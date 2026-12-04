/* Footer — a pastel band with scalloped top edge, flowers and a friendly sign-off. */
import { Link } from 'react-router-dom'
import { Flower, Star } from '../illustrations/Doodles'
import './Footer.css'

export default function Footer() {
  return (
    <footer
      className="footer has-scallop scallop-top"
      style={{ ['--scallop-color' as string]: 'var(--pink-soft)' }}
    >
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-logo">Seat<em>Quest</em></p>
          <p className="footer-tag">Hop on, learn lots, collect all the seats!</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/progress">Progress</Link>
          <Link to="/login">Log in</Link>
          <Link to="/signup">Sign up</Link>
        </nav>

        <div className="footer-doodles" aria-hidden="true">
          <Flower size={44} color="#ffcf5c" />
          <Star size={28} />
          <Flower size={34} color="#4cc5e0" />
        </div>
      </div>

      <p className="footer-note">Made with 🧡 for curious minds · Phase 1 (frontend only)</p>
    </footer>
  )
}
