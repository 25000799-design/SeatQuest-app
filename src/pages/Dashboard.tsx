/* Dashboard — pick a subject, pick a difficulty, start the session.
   Also shows a small mock progress sticker and the logged-in user's
   real name (saved as profile metadata at sign-up). */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { subjects, difficulties, mockUser } from '../data/mockData'
import { Flower, Star, Sparkle } from '../components/illustrations/Doodles'
import { useAuth } from '../context/AuthContext'
import './Dashboard.css'

export default function Dashboard() {
  const { user, signOut } = useAuth()

  // real name from Supabase profile metadata; falls back for demo mode
  const displayName = user?.user_metadata?.name ?? mockUser.name

  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [selectedDifficulty, setSelectedDifficulty] = useState('easy')
  const navigate = useNavigate()

  const canStart = selectedSubject !== null

  // Start the study session: carry the chosen subject + difficulty
  // to the Study Game page so it knows what to generate.
  const startSession = () => {
    if (canStart) {
      navigate('/study', {
        state: { subject: selectedSubject, difficulty: selectedDifficulty },
      })
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="dashboard container">
      {/* ---- welcome row ---- */}
      <section className="dash-welcome">
        <div>
        <h1 className="dash-title">
          Hey {displayName}, <em>ready to ride?</em>
        </h1>
        <p className="dash-sub">
          Pick a subject and a difficulty, then start your study session.
        </p>
        <button type="button" className="btn btn-cream btn-sm logout-btn" onClick={handleLogout}>
          Log out
        </button>
        </div>
        <div className="dash-stats sticker tilt-right">
          <div className="stat">
            <span className="stat-num">{mockUser.streak}🔥</span>
            <span className="stat-label">day streak</span>
          </div>
          <div className="stat">
            <span className="stat-num">{mockUser.xp}</span>
            <span className="stat-label">XP earned</span>
          </div>
          <div className="stat">
            <span className="stat-num">{mockUser.level}</span>
            <span className="stat-label">your level</span>
          </div>
        </div>
      </section>

      {/* ---- subject cards (varied sticker shapes) ---- */}
      <section className="dash-section">
        <h2 className="dash-heading">
          1 · Choose your <em>subject</em>
          <Flower size={30} color="#ffcf5c" className="dash-flower" />
        </h2>

        <div className="subject-cards">
          {subjects.map((subject, i) => {
            const selected = selectedSubject === subject.id
            return (
              <button
                key={subject.id}
                type="button"
                className={`subject-card card-${subject.color} ${i % 2 ? 'tilt-right' : 'tilt-left'} ${selected ? 'selected' : ''}`}
                onClick={() => setSelectedSubject(subject.id)}
                aria-pressed={selected}
              >
                <span className="card-emoji">{subject.emoji}</span>
                <h3>{subject.name}</h3>
                <p>{subject.description}</p>
                <span className="card-check" aria-hidden="true">
                  {selected ? '✓' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* ---- difficulty picker ---- */}
      <section className="dash-section">
        <h2 className="dash-heading">2 · Choose your <em>difficulty</em></h2>

        <div className="difficulty-row">
          {difficulties.map((difficulty) => {
            const selected = selectedDifficulty === difficulty.id
            return (
              <button
                key={difficulty.id}
                type="button"
                className={`difficulty-pill diff-${difficulty.id} ${selected ? 'selected' : ''}`}
                onClick={() => setSelectedDifficulty(difficulty.id)}
                aria-pressed={selected}
              >
                <span>{difficulty.emoji} {difficulty.label}</span>
                <small>{difficulty.description}</small>
              </button>
            )
          })}
        </div>
      </section>

      {/* ---- start button + mini progress ---- */}
      <section className="dash-bottom">
        <button
          type="button"
          className="btn btn-coral btn-lg start-btn"
          onClick={startSession}
          disabled={!canStart}
        >
          {canStart ? '🚌 Start Study Session' : 'Pick a subject first…'}
        </button>

        <div className="mini-progress sticker">
          <Star size={26} className="mini-star" />
          <h3>Learning progress</h3>
          <p className="mini-line">Seats filled this week</p>
          <div className="mini-track" role="progressbar" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Weekly progress">
            <div className="mini-fill" style={{ width: '62%' }} />
          </div>
          <p className="mini-note">62% of your weekly goal — keep riding!</p>
          <Sparkle size={20} color="#ff7fa8" className="mini-sparkle" />
          <Link to="/progress" className="mini-link">See full progress →</Link>
        </div>
      </section>
    </div>
  )
}
