/* ============================================================
   The ONE place where the Supabase connection is created.
   Every file that needs Supabase imports from here.

   ⚠️ The values come from your `.env` file (never hardcoded).
   If you see the warning in the console, fill in your `.env`:
   Supabase Dashboard → Settings → API → Project URL + anon key.
   ============================================================ */
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// Friendly flag so the app can run in "demo mode" until .env is filled in.
// (We must pass createClient a *valid URL* even in demo mode, or it throws.)
export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  !supabaseUrl.includes('YOUR_PROJECT_URL_HERE') &&
  Boolean(supabaseAnonKey) &&
  !supabaseAnonKey.includes('YOUR_PUBLISHABLE_KEY_HERE')

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'http://localhost:0',
  supabaseAnonKey || 'placeholder-key',
)
