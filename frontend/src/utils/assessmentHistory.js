import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'

const HISTORY_KEY = 'pcd_assessment_history'

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function getAssessmentHistory() {
  const raw = localStorage.getItem(HISTORY_KEY)
  if (!raw) return []
  const parsed = safeJsonParse(raw, [])
  return Array.isArray(parsed) ? parsed : []
}

export function saveAssessmentEntry(entry) {
  const history = getAssessmentHistory()
  const enriched = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...entry,
  }
  const updated = [enriched, ...history].slice(0, 300)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))

  // Best-effort cloud sync; local save should still work without Supabase.
  void pushAssessmentToSupabase(enriched)

  return enriched
}

export function clearAssessmentHistory() {
  localStorage.removeItem(HISTORY_KEY)
}

async function pushAssessmentToSupabase(entry) {
  if (!isSupabaseConfigured || !supabase) return

  const form = entry.form || {}
  const result = entry.result || {}

  await supabase.from('assessments').upsert(
    {
      id: entry.id,
      assessed_at: entry.assessed_at,
      patient_name: form.patient_name || null,
      age: form.age ?? null,
      gender: form.gender || null,
      height_cm: form.height_cm ?? null,
      weight_kg: form.weight_kg ?? null,
      bmi: form.bmi ?? null,
      exercise_days: form.exercise_days ?? null,
      pcd_probability: result.pcd_probability ?? null,
      asthma_probability: result.asthma_probability ?? null,
      risk_level: result.risk_level || null,
      bmi_category: result.bmi_category || null,
      recommendation: result.recommendation || null,
      key_factors: result.key_factors || [],
      payload: entry,
    },
    { onConflict: 'id' }
  )
}

export async function fetchSupabaseHistory() {
  if (!isSupabaseConfigured || !supabase) return []

  const { data, error } = await supabase
    .from('assessments')
    .select('*')
    .order('assessed_at', { ascending: false })

  if (error || !data) return []

  return data.map((row) => {
    if (row.payload) return row.payload
    return {
      id: row.id,
      assessed_at: row.assessed_at,
      form: {
        patient_name: row.patient_name,
        age: row.age,
        gender: row.gender,
        height_cm: row.height_cm,
        weight_kg: row.weight_kg,
        bmi: row.bmi,
        exercise_days: row.exercise_days,
      },
      result: {
        pcd_probability: row.pcd_probability,
        asthma_probability: row.asthma_probability,
        risk_level: row.risk_level,
        bmi_category: row.bmi_category,
        recommendation: row.recommendation,
        key_factors: row.key_factors || [],
      },
    }
  })
}

function csvEscape(value) {
  const str = String(value ?? '')
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function historyToCsv(history) {
  const header = [
    'id',
    'assessed_at',
    'patient_name',
    'age',
    'gender',
    'height_cm',
    'weight_kg',
    'bmi',
    'exercise_days',
    'pcd_probability',
    'asthma_probability',
    'risk_level',
    'bmi_category',
    'recommendation',
    'key_factors',
  ]

  const lines = history.map((item) => {
    const form = item.form || {}
    const result = item.result || {}
    return [
      item.id,
      item.assessed_at,
      form.patient_name,
      form.age,
      form.gender,
      form.height_cm,
      form.weight_kg,
      form.bmi,
      form.exercise_days,
      result.pcd_probability,
      result.asthma_probability,
      result.risk_level,
      result.bmi_category,
      result.recommendation,
      (result.key_factors || []).join(' | '),
    ]
      .map(csvEscape)
      .join(',')
  })

  return [header.join(','), ...lines].join('\n')
}

export function downloadHistoryCsv(history, fileName = 'pcd_assessment_history.csv') {
  const csv = historyToCsv(history)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName
  link.click()
  URL.revokeObjectURL(link.href)
}
