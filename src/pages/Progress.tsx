/* Progress — TODAY's real gameplay results, tracked automatically
   by gameStats.ts when a game reaches 10/10. Shows a daily
   overview + per-subject cards (times played, latest result,
   overall performance) with progress bars. */
import { Link } from 'react-router-dom'
import { getDailySummary } from '../game/gameStats'
import { subjects, mockUser } from '../data/mockData'
import { Star, Sparkle, Flower } from '../components/illustrations/Doodles'
import './Progress.css'

export default function Progress() {
  const summary = getDailySummary()
  const today = new Date().toLocaleDateString('en-MY', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <div className="progress container">
      <header className="progress-header">
        <h1 className="progress-title">Today's <em>journey</em> report</h1>
        <p className="progress-sub">{today} — every completed bus trip counts!</p>
        <Star size={34} className="progress-star" />
      </header>

      {/* ---- daily overview ---- */}
      <section className="summary-row">
        <div className="sticker summary-card sum-pink tilt-left">
          <span className="summary-emoji">🎫</span>
          <p className="summary-num">{summary.totalGames}</p>
          <p className="summary-label">games played today</p>
        </div>
        <div className="sticker summary-card sum-blue tilt-right">
          <span className="summary-emoji">📚</span>
          <p className="summary-num">{summary.subjectsAttempted}</p>
          <p className="summary-label">subjects attempted</p>
        </div>
        <div className="sticker summary-card sum-yellow tilt-left">
          <span className="summary-emoji">🎯</span>
          <p className="summary-num">{summary.overallPercent}%</p>
          <p className="summary-label">overall performance</p>
        </div>
      </section>

      {/* ---- per-subject daily results ---- */}
      <section className="subject-results">
        <h2 className="progress-heading">
          Subject <em>results</em>
          <Sparkle size={22} color="#8DB9F5" />
        </h2>

        {summary.perSubject.length === 0 ? (
          <div className="empty-state sticker text-center">
            <p className="empty-emoji">🚌</p>
            <p className="empty-title">No trips recorded yet today.</p>
            <p className="empty-sub">
              Every answered question counts — finish a game or even leave partway
              through, and your progress will appear here automatically.
            </p>
            <Link to="/dashboard" className="btn btn-violet">🚌 Pick a subject to play</Link>
          </div>
        ) : (
          <div className="subject-cards-grid">
            {summary.perSubject.map((s) => {
              const meta = subjects.find((x) => x.id === s.subject)
              return (
                <article key={s.subject} className="subject-result-card sticker">
                  <header className="src-head">
                    <span className="src-emoji">{meta?.emoji ?? '📘'}</span>
                    <div>
                      <h3 className="src-name">{s.subjectName}</h3>
                      <p className="src-plays">
                        played {s.timesPlayed}× today · {s.questionsAnswered} question{s.questionsAnswered === 1 ? '' : 's'} answered
                      </p>
                    </div>
                    <span className="src-latest" title="Latest result">{s.latestPercent}%</span>
                  </header>

                  <div className="src-bars">
                    <div className="src-bar-row">
                      <span className="src-bar-label">Latest</span>
                      <div className="src-bar-track">
                        <div className="src-bar-fill fill-blue" style={{ width: `${s.latestPercent}%` }} />
                      </div>
                      <span className="src-bar-val">{s.latestPercent}%</span>
                    </div>
                    <div className="src-bar-row">
                      <span className="src-bar-label">Overall</span>
                      <div className="src-bar-track">
                        <div className="src-bar-fill fill-mint" style={{ width: `${s.averagePercent}%` }} />
                      </div>
                      <span className="src-bar-val">{s.averagePercent}%</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* ---- navigation back ---- */}
      <div className="keep-going sticker">
        <Flower size={44} color="#F29BB8" />
        <div>
          <h3>Keep the wheels turning, {mockUser.name}!</h3>
          <p>Replay a subject to add another trip to today's log — previous records are kept.</p>
          <Link to="/dashboard" className="btn btn-violet">🚌 Back to subject selection</Link>
        </div>
      </div>
    </div>
  )
}
