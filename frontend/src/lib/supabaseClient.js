import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null

export async function getSupabaseStatus() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      configured: false,
      connected: false,
      tableReady: false,
      message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY',
    }
  }

  try {
    const { error } = await supabase.from('assessments').select('id', { head: true, count: 'exact' })

    if (!error) {
      return {
        configured: true,
        connected: true,
        tableReady: true,
        message: 'Connected and assessments table accessible.',
      }
    }

    const msg = String(error.message || '')
    const missingTable = msg.toLowerCase().includes('relation') && msg.toLowerCase().includes('does not exist')

    return {
      configured: true,
      connected: true,
      tableReady: !missingTable,
      message: missingTable
        ? 'Connected, but table "assessments" is missing. Create table first.'
        : `Connected, but query failed: ${msg}`,
    }
  } catch (err) {
    return {
      configured: true,
      connected: false,
      tableReady: false,
      message: `Connection failed: ${String(err)}`,
    }
  }
}
