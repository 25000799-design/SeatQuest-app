/* AuthShell — shared layout for Login & Sign-up pages.
   Left: a playful pink "ticket" panel with doodles.
   Right: the form card (children go here). */
import { Flower, Sparkle, Star } from '../illustrations/Doodles'
import BusIllustration from '../illustrations/BusIllustration'
import './AuthShell.css'

interface AuthShellProps {
  title: string
  subtitle: string
  children: React.ReactNode
}

export default function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="authshell container">
      {/* decorative left panel (hidden on mobile) */}
      <aside className="auth-art has-scallop scallop-bottom" style={{ ['--scallop-color' as string]: 'var(--pink)' }} aria-hidden="true">
        <Flower size={56} color="#ffcf5c" className="auth-flower-1" />
        <Star size={32} className="auth-star-1" />
        <Sparkle size={24} color="#fffaf2" className="auth-sparkle-1" />
        <BusIllustration size={300} />
        <p className="auth-art-quote">
          "Every expert was once a beginner<br />holding a bus ticket."
        </p>
      </aside>

      {/* form side */}
      <section className="auth-form-side">
        <div className="sticker auth-card tilt-left">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <p className="auth-note">🔐 Accounts are saved by the SeatQuest server.</p>
        </div>
      </section>
    </div>
  )
}
