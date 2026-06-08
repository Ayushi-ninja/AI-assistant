import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const finalUrl = !url || url.includes('your_supabase') ? 'https://dummy-placeholder.supabase.co' : url
  const finalAnonKey = !anonKey || anonKey.includes('your_supabase') ? 'dummy-key' : anonKey

  return createBrowserClient(finalUrl, finalAnonKey)
}
