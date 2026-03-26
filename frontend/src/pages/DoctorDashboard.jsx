import { useEffect, useMemo, useState } from 'react'
import { Download, Filter, RefreshCw, Trash2 } from 'lucide-react'
import {
  clearAssessmentHistory,
  fetchSupabaseHistory,
  downloadHistoryCsv,
  getAssessmentHistory,
} from '../utils/assessmentHistory'
import { getSupabaseStatus } from '../lib/supabaseClient'
import '../styles/Pages.css'

function normalize(str) {
  return String(str || '').trim().toLowerCase()
}

export default function DoctorDashboard() {
  const [history, setHistory] = useState(() => getAssessmentHistory())
  const [supabaseStatus, setSupabaseStatus] = useState({
    configured: false,
    connected: false,
    tableReady: false,
    message: 'Checking...',
  })
  const [syncing, setSyncing] = useState(false)
  const [search, setSearch] = useState('')
  const [risk, setRisk] = useState('all')
  const [bmiCategory, setBmiCategory] = useState('all')
  const [minAge, setMinAge] = useState('')
  const [maxAge, setMaxAge] = useState('')

  const filtered = useMemo(() => {
    return history.filter((item) => {
      const form = item.form || {}
      const result = item.result || {}
      const nameMatch =
        normalize(form.patient_name).includes(normalize(search)) ||
        normalize(form.gender).includes(normalize(search))

      const riskMatch = risk === 'all' || result.risk_level === risk
      const bmiMatch = bmiCategory === 'all' || result.bmi_category === bmiCategory

      const age = Number(form.age || 0)
      const minOk = minAge === '' || age >= Number(minAge)
      const maxOk = maxAge === '' || age <= Number(maxAge)

      return nameMatch && riskMatch && bmiMatch && minOk && maxOk
    })
  }, [history, search, risk, bmiCategory, minAge, maxAge])

  const stats = useMemo(() => {
    const total = filtered.length
    if (!total) {
      return { total: 0, high: 0, moderate: 0, low: 0, avgPcd: 0 }
    }
    const high = filtered.filter((x) => x.result?.risk_level === 'high').length
    const moderate = filtered.filter((x) => x.result?.risk_level === 'moderate').length
    const low = filtered.filter((x) => x.result?.risk_level === 'low').length
    const avgPcd =
      filtered.reduce((sum, x) => sum + Number(x.result?.pcd_probability || 0), 0) / total

    return { total, high, moderate, low, avgPcd }
  }, [filtered])

  const refreshFromSupabase = async () => {
    setSyncing(true)
    const status = await getSupabaseStatus()
    setSupabaseStatus(status)

    const local = getAssessmentHistory()
    if (!status.configured || !status.connected) {
      setHistory(local)
      setSyncing(false)
      return
    }

    const remote = await fetchSupabaseHistory()
    const mergedMap = new Map()
    for (const item of [...remote, ...local]) {
      if (item?.id) mergedMap.set(item.id, item)
    }
    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.assessed_at).getTime() - new Date(a.assessed_at).getTime()
    )

    setHistory(merged)
    setSyncing(false)
  }

  useEffect(() => {
    void refreshFromSupabase()
  }, [])

  const onClearAll = () => {
    clearAssessmentHistory()
    setHistory([])
  }

  return (
    <div className="page doctor-page">
      <h1>Doctor Dashboard</h1>
      <p className="subtitle">Filter patient assessments, review trends, and export for viva/demo.</p>

      <div className="doctor-actions">
        <button className="btn btn-primary" onClick={refreshFromSupabase} disabled={syncing}>
          <RefreshCw size={16} className={syncing ? 'spin' : ''} />
          {syncing ? 'Syncing...' : 'Sync Status'}
        </button>
        <button className="btn btn-secondary" onClick={() => downloadHistoryCsv(filtered, 'pcd_filtered_dashboard.csv')}>
          <Download size={16} /> Export Filtered CSV
        </button>
        <button className="btn" onClick={onClearAll} style={{ backgroundColor: '#dc2626', color: '#fff' }}>
          <Trash2 size={16} /> Clear All History
        </button>
      </div>

      <section className="card supabase-status">
        <h2>Supabase Connection</h2>
        <p>
          <strong>Configured:</strong> {supabaseStatus.configured ? 'Yes' : 'No'} |{' '}
          <strong>Connected:</strong> {supabaseStatus.connected ? 'Yes' : 'No'} |{' '}
          <strong>Table Ready:</strong> {supabaseStatus.tableReady ? 'Yes' : 'No'}
        </p>
        <p>{supabaseStatus.message}</p>
      </section>

      <section className="doctor-kpis">
        <article className="kpi-card">
          <h3>Total Cases</h3>
          <p>{stats.total}</p>
        </article>
        <article className="kpi-card high">
          <h3>High Risk</h3>
          <p>{stats.high}</p>
        </article>
        <article className="kpi-card moderate">
          <h3>Moderate Risk</h3>
          <p>{stats.moderate}</p>
        </article>
        <article className="kpi-card low">
          <h3>Low Risk</h3>
          <p>{stats.low}</p>
        </article>
        <article className="kpi-card">
          <h3>Avg PCD Probability</h3>
          <p>{(stats.avgPcd * 100).toFixed(1)}%</p>
        </article>
      </section>

      <section className="doctor-filters card">
        <h2><Filter size={18} /> Filters</h2>
        <div className="filter-grid">
          <div className="form-group">
            <label>Search (Name/Gender)</label>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient" />
          </div>
          <div className="form-group">
            <label>Risk Level</label>
            <select value={risk} onChange={(e) => setRisk(e.target.value)}>
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="form-group">
            <label>BMI Category</label>
            <select value={bmiCategory} onChange={(e) => setBmiCategory(e.target.value)}>
              <option value="all">All</option>
              <option value="underweight">Underweight</option>
              <option value="normal">Normal</option>
              <option value="overweight">Overweight</option>
              <option value="obese">Obese</option>
            </select>
          </div>
          <div className="form-group">
            <label>Min Age</label>
            <input type="number" value={minAge} onChange={(e) => setMinAge(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Max Age</label>
            <input type="number" value={maxAge} onChange={(e) => setMaxAge(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="history-table-wrap card">
        <h2>Patient History Table</h2>
        <div className="history-scroll">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>BMI</th>
                <th>Exercise</th>
                <th>PCD %</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const form = item.form || {}
                const result = item.result || {}
                return (
                  <tr key={item.id}>
                    <td>{new Date(item.assessed_at).toLocaleString()}</td>
                    <td>{form.patient_name || '-'}</td>
                    <td>{form.age ?? '-'}</td>
                    <td>{form.gender || '-'}</td>
                    <td>{Number(form.bmi || 0).toFixed(1)}</td>
                    <td>{form.exercise_days ?? '-'}</td>
                    <td>{(Number(result.pcd_probability || 0) * 100).toFixed(1)}%</td>
                    <td>
                      <span className={`badge badge-${result.risk_level || 'low'}`}>
                        {(result.risk_level || 'low').toUpperCase()}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 20 }}>
                    No records found. Run assessments from Check Symptoms page.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
