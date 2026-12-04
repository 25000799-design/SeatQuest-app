/* Navbar — the site header with logo + page links.
   Shows a hamburger menu on mobile. */
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Navbar.css'

const links = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/progress', label: 'Progress' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="navbar has-scallop scallop-bottom" style={{ ['--scallop-color' as string]: 'var(--pink)' }}>
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-wheel" aria-hidden="true">
            <svg viewBox="0 0 30 30" width="30" height="30">
              <circle cx="15" cy="15" r="13" fill="#33302e" />
              <circle cx="15" cy="15" r="5.5" fill="#fffaf2" />
              <circle cx="15" cy="15" r="2" fill="#ffcf5c" />
            </svg>
          </span>
          <span className="logo-text">
            Seat<em>Quest</em>
          </span>
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/login" className="btn btn-cream btn-sm nav-cta" onClick={() => setOpen(false)}>
            Log in
          </Link>
        </nav>

        <button
          className={`nav-burger ${open ? 'open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
