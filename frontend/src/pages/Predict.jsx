import { useMemo, useState } from 'react'
import { AlertCircle, Loader } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { saveAssessmentEntry } from '../utils/assessmentHistory'
import '../styles/Pages.css'

const defaultForm = {
  patient_name: '',
  age: 20,
  gender: 'Prefer not to say',
  height_cm: 170,
  weight_kg: 65,
  cough: 1,
  sinus_infection: 1,
  ear_infection: 1,
  asthma_response: 0,
  nitric_oxide: 0.2,
  exercise_days: 3,
  model: 'random_forest'
}

export default function Predict() {
  const navigate = useNavigate()
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const bmi = useMemo(() => {
    const hMeters = Number(form.height_cm) / 100
    const weight = Number(form.weight_kg)
    if (!hMeters || hMeters <= 0) return 0
    return weight / (hMeters * hMeters)
  }, [form.height_cm, form.weight_kg])

  const bmiCategory = useMemo(() => {
    if (bmi < 18.5) return 'Underweight'
    if (bmi < 25) return 'Normal'
    if (bmi < 30) return 'Overweight'
    return 'Obese'
  }, [bmi])

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    if (bmi <= 0 || Number.isNaN(bmi)) {
      setError('Please enter valid height and weight values.')
      setLoading(false)
      return
    }

    const payload = {
      ...form,
      bmi: Number(bmi.toFixed(2)),
      age: Number(form.age),
      height_cm: Number(form.height_cm),
      weight_kg: Number(form.weight_kg),
    }

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error(`Prediction request failed: ${response.status}`)
      }

      const data = await response.json()
      setResult(data)
      const assessment = {
        form: payload,
        result: data,
        assessed_at: new Date().toISOString(),
      }
      localStorage.setItem('pcd_latest_assessment', JSON.stringify(assessment))
      saveAssessmentEntry(assessment)
    } catch (err) {
      setError(err.message || 'Unexpected error while predicting')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high':
        return '#dc2626'
      case 'moderate':
        return '#f59e0b'
      case 'low':
        return '#10b981'
      default:
        return '#666'
    }
  }

  return (
    <div className="page predict-page">
      <h1>Symptom Checker</h1>
      <p className="subtitle">Enter personal and symptom details for AI-based PCD risk assessment</p>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="symptom-form">
          <div className="form-group">
            <label>Patient Name</label>
            <input
              type="text"
              value={form.patient_name}
              onChange={(e) => updateField('patient_name', e.target.value)}
              placeholder="Enter patient full name"
            />
          </div>

          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              min="1"
              max="110"
              value={form.age}
              onChange={(e) => updateField('age', Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group">
            <label>Height (cm)</label>
            <input
              type="number"
              min="80"
              max="250"
              value={form.height_cm}
              onChange={(e) => updateField('height_cm', Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              min="15"
              max="350"
              value={form.weight_kg}
              onChange={(e) => updateField('weight_kg', Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>BMI (Auto): {bmi.toFixed(1)}</label>
            <input type="range" min="10" max="50" value={Math.min(50, Math.max(10, bmi || 10))} readOnly />
            <small>BMI Category: {bmiCategory}</small>
          </div>

          <div className="form-group">
            <label>Chronic Cough</label>
            <select value={form.cough} onChange={(e) => updateField('cough', Number(e.target.value))}>
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
            <small>Do you have a persistent cough lasting more than 3 weeks?</small>
          </div>

          <div className="form-group">
            <label>Frequent Sinus Infection</label>
            <select
              value={form.sinus_infection}
              onChange={(e) => updateField('sinus_infection', Number(e.target.value))}
            >
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
            <small>Do you experience frequent sinus infections or nasal congestion?</small>
          </div>

          <div className="form-group">
            <label>Frequent Ear Infection</label>
            <select
              value={form.ear_infection}
              onChange={(e) => updateField('ear_infection', Number(e.target.value))}
            >
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
            <small>Do you have a history of recurrent ear infections?</small>
          </div>

          <div className="form-group">
            <label>Responds to Asthma Treatment</label>
            <select
              value={form.asthma_response}
              onChange={(e) => updateField('asthma_response', Number(e.target.value))}
            >
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
            <small>Do your symptoms improve with asthma medications?</small>
          </div>

          <div className="form-group">
            <label>Nasal Nitric Oxide Level ({form.nitric_oxide.toFixed(2)} ppb)</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={form.nitric_oxide}
              onChange={(e) => updateField('nitric_oxide', Number(e.target.value))}
            />
            <small>Normal: 200+ ppb | Normalized: {(form.nitric_oxide * 200).toFixed(0)} ppb</small>
          </div>

          <div className="form-group">
            <label>Exercise Days / Week</label>
            <select value={form.exercise_days} onChange={(e) => updateField('exercise_days', Number(e.target.value))}>
              <option value={0}>0 days</option>
              <option value={1}>1 day</option>
              <option value={2}>2 days</option>
              <option value={3}>3 days</option>
              <option value={4}>4 days</option>
              <option value={5}>5 days</option>
              <option value={6}>6 days</option>
              <option value={7}>7 days</option>
            </select>
            <small>Weekly physical activity helps respiratory fitness.</small>
          </div>

          <div className="form-group">
            <label>Model Selection</label>
            <select value={form.model} onChange={(e) => updateField('model', e.target.value)}>
              <option value="random_forest">Random Forest (Recommended)</option>
              <option value="logistic_regression">Logistic Regression</option>
            </select>
          </div>

          <button disabled={loading} type="submit" className="btn btn-primary">
            {loading ? (
              <>
                <Loader className="spin" size={20} /> Analyzing...
              </>
            ) : (
              'Get Assessment'
            )}
          </button>
        </form>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {result && (
          <div className={`result-card result-${result.risk_level}`}>
            <h2>Assessment Result</h2>
            
            <div className="result-grid">
              <div className="result-item">
                <span className="label">PCD Probability</span>
                <div className="probability-bar">
                  <div 
                    className="probability-fill" 
                    style={{
                      width: `${result.pcd_probability * 100}%`,
                      backgroundColor: getRiskColor(result.risk_level)
                    }}
                  />
                </div>
                <span className="value">{(result.pcd_probability * 100).toFixed(1)}%</span>
              </div>

              <div className="result-item">
                <span className="label">Risk Level</span>
                <div 
                  className={`risk-badge risk-${result.risk_level}`}
                  style={{ borderColor: getRiskColor(result.risk_level) }}
                >
                  {result.risk_level.toUpperCase()}
                </div>
              </div>

              <div className="result-item">
                <span className="label">Asthma Probability</span>
                <span className="value">{(result.asthma_probability * 100).toFixed(1)}%</span>
              </div>
            </div>

            <div className="recommendation">
              <h3>Recommendation</h3>
              <p>{result.recommendation}</p>
              <p><strong>BMI Category:</strong> {result.bmi_category}</p>
              <p><strong>Exercise Feedback:</strong> {result.exercise_feedback}</p>
              {result.key_factors?.length > 0 && (
                <>
                  <h3>Key Factors</h3>
                  <ul>
                    {result.key_factors.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <button className="btn btn-secondary" onClick={() => navigate('/report')}>
                Generate Report
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
