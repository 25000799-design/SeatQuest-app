/* Progress — sample completed sessions + a friendly summary.
   All data is fake (see mockData.ts). */
import { sampleSessions, mockUser } from '../data/mockData'
import { Star, Sparkle, Flower } from '../components/illustrations/Doodles'
import './Progress.css'

// total correct answers across all sample sessions
const totalCorrect = sampleSessions.reduce((sum, s) => sum + s.score, 0)
const totalQuestions = sampleSessions.reduce((sum, s) => sum + s.total, 0)
const average = Math.round((totalCorrect / totalQuestions) * 100)

const bestSubject = 'Biology'

export default function Progress() {
  return (
    <div className="progress container">
      <header className="progress-header">
        <h1 className="progress-title">Your <em>journey</em> so far</h1>
        <p className="progress-sub">
          Every question answered is a mile travelled. Here's your trip log!
        </p>
        <Star size={34} className="progress-star" />
      </header>

      {/* ---- summary: three playful stat stickers ---- */}
      <section className="summary-row">
        <div className="sticker summary-card sum-pink tilt-left">
          <span className="summary-emoji">🎫</span>
          <p className="summary-num">{sampleSessions.length}</p>
          <p className="summary-label">rides completed</p>
        </div>
        <div className="sticker summary-card sum-blue tilt-right">
          <span className="summary-emoji">✅</span>
          <p className="summary-num">{average}%</p>
          <p className="summary-label">average score</p>
        </div>
        <div className="sticker summary-card sum-yellow tilt-left">
          <span className="summary-emoji">🏆</span>
          <p className="summary-num">{bestSubject}</p>
          <p className="summary-label">best subject</p>
        </div>
      </section>

      {/* ---- session log: a coral scalloped band ---- */}
      <section
        className="sessions-band has-scallop scallop-top scallop-bottom"
        style={{ ['--scallop-color' as string]: 'var(--cream)' }}
      >
        <div className="sessions-inner">
          <h2 className="sessions-title">Ride <em>log</em></h2>
          <Sparkle size={24} color="#ffefc7" className="sessions-sparkle" />

          <ul className="sessions-list">
            {sampleSessions.map((session, i) => {
              const pct = Math.round((session.score / session.total) * 100)
              return (
                <li key={i} className={`session-row ${i % 2 ? 'odd' : ''}`}>
                  <span className="session-emoji">{session.emoji}</span>
                  <span className="session-subject">{session.subject}</span>
                  <span className="session-date">{session.date}</span>
                  <span className="session-score">{session.score}/{session.total}</span>
                  <div className="session-track" aria-hidden="true">
                    <div className="session-fill" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ---- keep-going note ---- */}
      <div className="keep-going sticker">
        <Flower size={44} color="#ff7fa8" />
        <div>
          <h3>Keep the wheels turning, {mockUser.name}!</h3>
          <p>You're on a {mockUser.streak}-day streak — one more ride today and the bus gets a shiny new flag.</p>
        </div>
      </div>
    </div>
  )
}
