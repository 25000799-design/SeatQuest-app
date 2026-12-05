/* CompletionCard — the celebration screen shown when all 10
   characters have boarded. Offers two choices (Play Again →
   dashboard, Show Progress → progress page); either triggers a
   full-screen bus departure animation BEFORE navigating.
   Duplicate clicks are ignored while the animation plays. */
import { useState } from 'react'
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character, Star, Sparkle, Flower } from '../illustrations/Doodles'
import type { QuizStats } from '../../game/useQuizEngine'
import './GameCards.css'

interface CompletionCardProps {
  seats: (string | null)[]
  guessStats: { boarded: number; leftBehind: number }
  quizStats: QuizStats
  onPlayAgain: () => void
  onShowProgress: () => void
}

type Destination = 'dashboard' | 'progress' | null

export default function CompletionCard({
  seats,
  guessStats,
  quizStats,
  onPlayAgain,
  onShowProgress,
}: CompletionCardProps) {
  const [departing, setDeparting] = useState<Destination>(null)

  /** play the departure animation, then navigate once */
  const depart = (dest: Exclude<Destination, null>) => {
    if (departing) return // guard: ignore duplicate clicks / overlapping animations
    setDeparting(dest)
    // let the drive-off animation finish before navigating
    setTimeout(() => {
      if (dest === 'dashboard') onPlayAgain()
      else onShowProgress()
    }, 2600)
  }

  return (
    <div className="study container completion-wrap">
      {/* ---------- full-screen departure overlay ---------- */}
      {departing && (
        <div className="departure-overlay" role="presentation">
          <div className={`departure-bus dir-${departing}`}>
            <BusIllustration size={260} />
            <div className="departure-riders">
              {seats.map((id, i) => {
                const c = waitingCharacters.find((w) => w.id === id)
                return c ? <Character key={i} size={34} color={c.color} mood="excited" /> : null
              })}
            </div>
          </div>
          <p className="departure-text">
            {departing === 'dashboard' ? 'Off to pick the next trip… 🚌💨' : 'Heading to the report card… 🚌💨'}
          </p>
        </div>
      )}

      <div className={`sticker completion-card text-center tilt-left ${departing ? 'fading' : ''}`}>
        <Star size={40} className="completion-star" />
        <Sparkle size={26} color="#8DB9F5" className="completion-sparkle" />
        <Flower size={44} color="#F29BB8" className="completion-flower" />

        <h1 className="completion-title">All aboard! 🚌💨</h1>
        <p className="completion-sub">
          The bus is ready to depart! All {seats.length} characters found their seats.
          Where to next?
        </p>

        <div className="completion-bus">
          <BusIllustration size={280} />
          <div className="completion-riders">
            {seats.map((characterId, i) => {
              const character = waitingCharacters.find((c) => c.id === characterId)
              return character ? (
                <Character key={i} size={44} color={character.color} mood="excited" />
              ) : null
            })}
          </div>
        </div>

        <div className="completion-stats">
          <div className="stat-chip chip-pink">
            <span className="chip-num">{quizStats.questionsAnswered}</span>
            <span className="chip-label">questions answered</span>
          </div>
          <div className="stat-chip chip-green">
            <span className="chip-num">
              {quizStats.correctFirstTry + quizStats.correctLaterTry}
            </span>
            <span className="chip-label">correct answers</span>
          </div>
          <div className="stat-chip chip-coral">
            <span className="chip-num">{quizStats.wrongAttempts}</span>
            <span className="chip-label">wrong attempts</span>
          </div>
          <div className="stat-chip chip-blue">
            <span className="chip-num">{guessStats.boarded}</span>
            <span className="chip-label">characters boarded</span>
          </div>
        </div>

        <p className="completion-message">
          {quizStats.correctFirstTry >= quizStats.wrongAttempts
            ? 'Brilliant driving, captain — smooth answers and a full bus! 🌟'
            : 'A few bumpy stops along the way, but everyone made it aboard. Practice makes perfect! 💪'}
        </p>

        <div className="completion-actions">
          <button
            type="button"
            className="btn btn-violet btn-lg"
            onClick={() => depart('dashboard')}
            disabled={departing !== null}
          >
            🔄 Play again
          </button>
          <button
            type="button"
            className="btn btn-yellow btn-lg"
            onClick={() => depart('progress')}
            disabled={departing !== null}
          >
            📊 Show progress
          </button>
        </div>
        <p className="completion-note">
          {departing
            ? 'The bus is departing…'
            : 'Play again picks a fresh subject · Show progress reviews your day.'}
        </p>
      </div>
    </div>
  )
}
