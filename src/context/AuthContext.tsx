/* ============================================================
   AuthContext — tracks the logged-in user across all pages.

   It gives every component three things:
   - user:        the logged-in user (or null)
   - loading:     true while we check the saved session on startup
   - signUp/signIn/signOut: functions that talk to Supabase

   Accounts live in Supabase Auth (cloud), so login works both
   locally and on the deployed Vercel site — no Java backend
   needed for authentication.

   Sessions persist automatically: Supabase stores them in the
   browser's localStorage, so refreshing keeps users logged in.

   If Supabase is not configured in .env, the context falls back
   to demo mode so the UI stays explorable.
   ============================================================ */
import { createContext, useContext, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { setStudentId } from '../game/gameStats'

interface AuthResult {
  error: string | null
}

interface AuthContextValue {
  user: Session['user'] | null
  loading: boolean
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>
  signIn: (email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// translate Supabase error messages into friendly English
function friendlyError(message: string): string {
  if (message.includes('Invalid login credentials')) {
    return 'Wrong email or password. Please try again.'
  }
  if (message.includes('already registered')) {
    return 'That email already has an account. Try logging in instead.'
  }
  if (message.includes('Password should be at least')) {
    return 'Your password is too short — it needs at least 6 characters.'
  }
  return message
}

/** keep gameStats' server-sync id in step with the logged-in user */
function syncStudentId(user: Session['user'] | null) {
  setStudentId(user && user.id !== 'demo-user' ? user.id : null)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Session['user'] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false) // auth disabled in demo mode
      return
    }

    // 1. restore any saved session (keeps users logged in on refresh)
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      syncStudentId(data.session?.user ?? null)
      setLoading(false)
    })

    // 2. keep user state in sync on login/logout/token refresh
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      syncStudentId(session?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  async function signUp(name: string, email: string, password: string): Promise<AuthResult> {
    if (!isSupabaseConfigured) {
      // demo mode: accept anything and set a fake user so the game is playable
      setUser({ id: 'demo-user', email, user_metadata: { name } } as unknown as Session['user'])
      syncStudentId(null)
      return { error: null }
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }, // saved as profile metadata
    })
    return { error: error ? friendlyError(error.message) : null }
  }

  async function signIn(email: string, password: string): Promise<AuthResult> {
    if (!isSupabaseConfigured) {
      // demo mode: accept anything and set a fake user so the game is playable
      setUser({ id: 'demo-user', email, user_metadata: { name: 'Explorer' } } as unknown as Session['user'])
      syncStudentId(null)
      return { error: null }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? friendlyError(error.message) : null }
  }

  async function signOut() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    }
    setUser(null)
    syncStudentId(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// use this hook in any component: const { user, signIn } = useAuth()
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
