/* CompletionCard — the celebration screen shown when all 10
   characters have boarded. The only ending: the bus departs! */
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character, Star, Sparkle, Flower } from '../illustrations/Doodles'
import type { QuizStats } from '../../game/useQuizEngine'
import './GameCards.css'

interface CompletionCardProps {
  seats: (string | null)[]
  guessStats: { boarded: number; leftBehind: number }
  quizStats: QuizStats
  onRestart: () => void
}

export default function CompletionCard({
  seats,
  guessStats,
  quizStats,
  onRestart,
}: CompletionCardProps) {
  return (
    <div className="study container">
      <div className="sticker completion-card text-center tilt-left">
        <Star size={40} className="completion-star" />
        <Sparkle size={26} color="#4cc5e0" className="completion-sparkle" />
        <Flower size={44} color="#ff7fa8" className="completion-flower" />

        <h1 className="completion-title">All aboard! 🚌💨</h1>
        <p className="completion-sub">
          The bus is ready to depart! All {seats.length} characters answered their way
          onto the SeatQuest bus. Enjoy the ride!
        </p>

        <div className="completion-bus completion-bus-departing">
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
          <button type="button" className="btn btn-coral btn-lg" onClick={onRestart}>
            🚌 Play again
          </button>
        </div>
        <p className="completion-note">Pick a new subject and difficulty for your next trip.</p>
      </div>
    </div>
  )
}
