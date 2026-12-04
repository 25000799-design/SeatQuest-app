/* CompletionCard — the celebration screen shown when all 5
   characters have boarded. Displays the full session stats. */
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character, Star, Sparkle, Flower } from '../illustrations/Doodles'
import type { QuizStats } from '../../game/useQuizEngine'
import './GameCards.css'

interface CompletionCardProps {
  seats: (string | null)[]
  guessStats: { successful: number; unsuccessful: number }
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

        <h1 className="completion-title">Bus full! 🎉</h1>
        <p className="completion-sub">
          All {seats.length} riders have boarded the SeatQuest bus. What a ride!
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
            <span className="chip-num">{guessStats.successful}</span>
            <span className="chip-label">preference guesses won</span>
          </div>
          <div className="stat-chip chip-yellow">
            <span className="chip-num">{guessStats.unsuccessful}</span>
            <span className="chip-label">preference guesses lost</span>
          </div>
        </div>

        <p className="completion-message">
          {quizStats.correctFirstTry >= quizStats.wrongAttempts
            ? 'Brilliant driving, captain — smooth answers and a full bus! 🌟'
            : 'Bumpy road, but you got everyone home. Practice makes perfect! 💪'}
        </p>

        <div className="completion-actions">
          <button type="button" className="btn btn-coral btn-lg" onClick={onRestart}>
            🚌 New session
          </button>
        </div>
        <p className="completion-note">A new session rolls fresh character preferences.</p>
      </div>
    </div>
  )
}
