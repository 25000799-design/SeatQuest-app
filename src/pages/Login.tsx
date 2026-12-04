/* Login — email + password form (demo only, no real auth yet). */
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'

export default function Login() {
  const navigate = useNavigate()

  // Demo submit: pretend to log in and go straight to the dashboard.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate('/dashboard')
  }

  return (
    <AuthShell title="Welcome back, rider! 🚌" subtitle="Show your ticket and take your seat.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="you@seatquest.fun" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="••••••••" required />
        </div>

        <button type="submit" className="btn btn-pink btn-lg">Log in</button>
      </form>

      <p className="auth-swap">
        New to SeatQuest? <Link to="/signup">Create an account</Link>
      </p>
    </AuthShell>
  )
}
