/* RequireAuth — a route guard.
   Wraps any page that needs a login. If the user is not logged in,
   they get redirected to /login (remembering where they wanted to
   go, so we can send them back after logging in). */
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // still checking for a saved session? show a tiny loading state
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Checking your ticket… 🎫</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
