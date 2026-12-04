/* Login — real email + password authentication via Supabase.
   Successful logins go to the Dashboard (or wherever the user
   was trying to reach before being asked to log in). */
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabaseClient'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()

  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // after login, send the user back where they were heading (default: dashboard)
  const destination = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy(true)

    const email = (event.currentTarget.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (event.currentTarget.elements.namedItem('password') as HTMLInputElement).value

    const { error } = await signIn(email, password)
    setBusy(false)

    if (error) {
      setError(error)
      return
    }

    if (isSupabaseConfigured) {
      navigate(destination, { replace: true }) // real login: user state updates automatically
    } else {
      navigate(destination) // demo mode: just move to the dashboard, like before
    }
  }

  return (
    <AuthShell title="Welcome back, rider! 🚌" subtitle="Show your ticket and take your seat.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@seatquest.fun" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder="••••••••" required />
        </div>

        {error && <p className="auth-message auth-error" role="alert">⚠️ {error}</p>}

        <button type="submit" className="btn btn-pink btn-lg" disabled={busy}>
          {busy ? 'Checking ticket…' : 'Log in'}
        </button>
      </form>

      <p className="auth-swap">
        New to SeatQuest? <Link to="/signup">Create an account</Link>
      </p>
    </AuthShell>
  )
}
