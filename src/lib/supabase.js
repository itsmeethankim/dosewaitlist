const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const hasSupabaseEnv = Boolean(supabaseUrl && supabaseAnonKey)
export const isDevelopment = import.meta.env.DEV

let supabaseClientPromise

async function getSupabaseClient() {
  if (!hasSupabaseEnv) {
    return null
  }

  if (!supabaseClientPromise) {
    supabaseClientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseAnonKey),
    )
  }

  return supabaseClientPromise
}

export async function insertWaitlistSignup(email) {
  const supabase = await getSupabaseClient()

  if (!supabase) {
    return {
      error: {
        code: 'config_missing',
        message: 'Waitlist backend not configured.',
      },
    }
  }

  return supabase.from('waitlist_signups').insert([{ email, source: 'doseai-waitlist' }])
}

export function getWaitlistErrorMessage(error) {
  const message = `${error?.message || ''} ${error?.details || ''}`.toLowerCase()

  if (error?.code === 'config_missing') {
    return 'waitlist_unavailable'
  }

  if (error?.code === '23505' || message.includes('duplicate key')) {
    return 'already_joined'
  }

  return 'unknown_error'
}
