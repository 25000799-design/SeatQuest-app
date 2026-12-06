/* ============================================================
   AuthContext — tracks the logged-in user across all pages.

   It gives every component three things:
   - user:        the logged-in user (or null)
   - loading:     true while we check the saved session on startup
   - signUp/signIn/signOut: functions that talk to the JAVA backend

   ALL program logic lives in the Java backend (assignment rule:
   the frontend must use the Java backend for all processing).
   Accounts are stored in server data/users.txt (plain arrays +
   file I/O). The session user is kept in localStorage so
   refreshes stay logged in; the student id is passed to
   gameStats so progress mirrors to the backend.

   The login form field is labelled "Email Address" but the
   backend accepts any username/email-style string.
   ============================================================ */
import { createContext, useContext, useEffect, useState } from 'react'
import { setStudentId } from '../game/gameStats'
import { apiUrl } from '../lib/apiBase'

interface AuthResult {
  error: string | null
}

interface AuthUser {
  id: string
  email: string
  user_metadata: { name: string }
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>
  signIn: (email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const SESSION_KEY = 'seatquest-session-user'

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function storeUser(u: AuthUser | null) {
  try {
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // storage unavailable — session just won't persist
  }
}

/** call the Java backend; returns [data, error] */
async function api(path: string, body: Record<string, string>): Promise<{ data: Record<string, unknown> | null; error: string | null }> {
  try {
    const res = await fetch(apiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    // the backend may be down and return an HTML error page — treat
    // any non-JSON body the same as "server down"
    const text = await res.text()
    let json: Record<string, unknown>
    try {
      json = JSON.parse(text) as Record<string, unknown>
    } catch {
      return { data: null, error: 'Cannot reach the SeatQuest server. Is it running on port 8080?' }
    }
    if (!res.ok) {
      return { data: null, error: (json.error as string) ?? 'Something went wrong.' }
    }
    return { data: json, error: null }
  } catch {
    return { data: null, error: 'Cannot reach the SeatQuest server. Is it running on port 8080?' }
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser)
  const [loading, setLoading] = useState(true)

  /* restore the stored session on startup (file-backed on the server) */
  useEffect(() => {
    setStudentId(user && user.id !== 'demo-user' ? user.id : null)
    setLoading(false)
  }, [])

  function applyUser(data: Record<string, unknown> | null): AuthUser {
    const u: AuthUser = {
      id: (data?.id as string) ?? 'demo-user',
      email: (data?.username as string) ?? 'demo',
      user_metadata: { name: (data?.name as string) ?? 'Explorer' },
    }
    setUser(u)
    storeUser(u)
    setStudentId(u.id.startsWith('demo') ? null : u.id) // server sync only for real accounts
    return u
  }

  async function signUp(name: string, email: string, password: string): Promise<AuthResult> {
    const { data, error } = await api('/api/signup', {
      username: email,
      password,
      name,
    })
    if (error) return { error }
    applyUser(data) // auto-login after signup
    return { error: null }
  }

  async function signIn(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await api('/api/login', {
      username: email,
      password,
    })
    if (error) return { error }
    applyUser(data)
    return { error: null }
  }

  async function signOut() {
    setUser(null)
    storeUser(null)
    setStudentId(null)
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
  if (!context) throw new Error('useAuth must be inside <AuthProvider>')
  return context
}
