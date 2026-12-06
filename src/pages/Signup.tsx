/* Sign-up — registers an account via the Java backend.
   The account is stored in data/users.txt on the server. */
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import { useAuth } from '../context/AuthContext'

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

    // the Java backend auto-logs-in the new student: straight to the destination
    navigate(destination)
  }

  return (
    <AuthShell title="Get your ticket! 🎫" subtitle="Create a free account and start filling seats.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" placeholder="Ada Lovelace" required />
        </div>

        <div className="field">
          <label htmlFor="email">Username</label>
          <input id="email" name="email" type="text" placeholder="yourname" required minLength={3} />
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
