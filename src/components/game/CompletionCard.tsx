/* CompletionCard — the end-of-game screen. Won = every rider
   boarded and the bus takes off. Lost = at least one rider was
   left behind after 3 failed attempts. */
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character, Star, Sparkle, Flower } from '../illustrations/Doodles'
import type { QuizStats } from '../../game/useQuizEngine'
import './GameCards.css'

interface CompletionCardProps {
  won: boolean
  seats: (string | null)[]
  leftBehind: string[]
  guessStats: { boarded: number; leftBehind: number }
  quizStats: QuizStats
  onRestart: () => void
}

export default function CompletionCard({
  won,
  seats,
  leftBehind,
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

        {won ? (
          <>
            <h1 className="completion-title">Bus takes off! 🚌💨</h1>
            <p className="completion-sub">
              Every rider answered correctly, boarded their preferred seat, and the
              SeatQuest bus is on its way. What a ride!
            </p>
          </>
        ) : (
          <>
            <h1 className="completion-title">Bus can't take off 🛑</h1>
            <p className="completion-sub">
              {leftBehind.length} rider{leftBehind.length === 1 ? '' : 's'} couldn't
              answer in 3 attempts and got left at the stop. Try again — everyone must
              board for the bus to leave!
            </p>
          </>
        )}

        <div className="completion-bus">
          <BusIllustration size={280} />
          <div className="completion-riders">
            {seats.map((characterId, i) => {
              const character = waitingCharacters.find((c) => c.id === characterId)
              return character ? (
                <Character key={i} size={44} color={character.color} mood="excited" />
              ) : null
            })}
            {!won &&
              leftBehind.map((characterId) => {
                const character = waitingCharacters.find((c) => c.id === characterId)
                return character ? (
                  <Character key={characterId} size={44} color={character.color} mood="sad" />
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
            <span className="chip-label">riders boarded</span>
          </div>
          <div className="stat-chip chip-coral">
            <span className="chip-num">{quizStats.wrongAttempts}</span>
            <span className="chip-label">wrong attempts</span>
          </div>
          <div className="stat-chip chip-blue">
            <span className="chip-num">{guessStats.leftBehind}</span>
            <span className="chip-label">riders left behind</span>
          </div>
        </div>

        <p className="completion-message">
          {won
            ? quizStats.correctFirstTry >= quizStats.wrongAttempts
              ? 'Brilliant driving, captain — smooth answers and a full bus! 🌟'
              : 'A few bumpy stops, but everyone made it aboard. Practice makes perfect! 💪'
            : 'So close! Review the explanations and give it another go. 💪'}
        </p>

        <div className="completion-actions">
          <button type="button" className="btn btn-coral btn-lg" onClick={onRestart}>
            🚌 Try again
          </button>
        </div>
        <p className="completion-note">A new session rolls fresh seat preferences.</p>
      </div>
    </div>
  )
}
