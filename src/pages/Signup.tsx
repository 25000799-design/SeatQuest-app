/* Sign-up — registers a real account via Supabase.
   The name is saved as profile metadata on the user. */
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabaseClient'

export default function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signUp } = useAuth()

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // after signup, send the user wherever they were heading (default: dashboard)
  const destination = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    setBusy(true)

    const name = (event.currentTarget.elements.namedItem('name') as HTMLInputElement).value.trim()
    const email = (event.currentTarget.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (event.currentTarget.elements.namedItem('password') as HTMLInputElement).value

    const { error } = await signUp(name, email, password)
    setBusy(false)

    if (error) {
      setError(error)
      return
    }

    if (isSupabaseConfigured) {
      setSuccess('Account created! Check your inbox to confirm your email, then log in.')
      // head to login after a short pause so the message is readable
      setTimeout(() => navigate('/login'), 2500)
    } else {
      // demo mode (no .env configured): pretend it worked, like before
      navigate(destination)
    }
  }

  return (
    <AuthShell title="Get your ticket! 🎫" subtitle="Create a free account and start filling seats.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" placeholder="Ada Lovelace" required />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@seatquest.fun" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder="At least 6 characters" minLength={6} required />
        </div>

        {error && <p className="auth-message auth-error" role="alert">⚠️ {error}</p>}
        {success && <p className="auth-message auth-success" role="status">🎉 {success}</p>}

        <button type="submit" className="btn btn-green btn-lg" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-swap">
        Already have a ticket? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  )
}
