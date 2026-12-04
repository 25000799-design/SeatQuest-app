/* Sign-up — name + email + password form (demo only, no real auth yet). */
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'

export default function Signup() {
  const navigate = useNavigate()

  // Demo submit: pretend to create the account and jump to the dashboard.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate('/dashboard')
  }

  return (
    <AuthShell title="Get your ticket! 🎫" subtitle="Create a free account and start filling seats.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" type="text" placeholder="Ada Lovelace" required />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="you@seatquest.fun" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="At least 6 characters" minLength={6} required />
        </div>

        <button type="submit" className="btn btn-green btn-lg">Create account</button>
      </form>

      <p className="auth-swap">
        Already have a ticket? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  )
}
