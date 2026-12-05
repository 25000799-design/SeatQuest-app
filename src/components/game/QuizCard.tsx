/* QuizCard — displays the current rider's question, tracks attempts
   + hints, and renders feedback. Pure presentation: all rules live
   in the useQuizEngine hook. */
import type { Question } from '../../game/types'
import { Character } from '../illustrations/Doodles'
import './GameCards.css'

interface QuizCardProps {
  question: Question
  phase: 'loading' | 'unanswered' | 'feedback' | 'resolved'
  attempts: number
  remainingAttempts: number
  maxAttempts: number
  lastAnswer: string | null
  wasCorrect: boolean
  showExplanation: boolean
  hintsUsed: number
  riderName: string | null
  riderSeat: string | null
  onAnswer: (answer: string) => void
  onAcknowledge: () => void
  onNextQuestion: () => void
}

export default function QuizCard(props: QuizCardProps) {
  const {
    question,
    phase,
    attempts,
    remainingAttempts,
    maxAttempts,
    lastAnswer,
    wasCorrect,
    showExplanation,
    hintsUsed,
    riderName,
    riderSeat,
    onAnswer,
    onAcknowledge,
    onNextQuestion,
  } = props

  const locked = phase !== 'unanswered'
  const resolved = phase === 'resolved'
  const finalFail = phase === 'feedback' && !wasCorrect && attempts >= maxAttempts
  const showExplanationNow = showExplanation || wasCorrect || finalFail

  return (
    <section className="sticker quiz-card">
      {/* the rider asking this question */}
      {riderName && riderSeat && (
        <div className="quiz-rider-row">
          <Character size={36} color="#ff7fa8" mood="happy" />
          <p className="quiz-rider-text">
            <strong>{riderName}</strong> wants the <strong>{riderSeat}</strong> — help them
            answer correctly so they can board!
          </p>
        </div>
      )}

      <div className="quiz-attempt-row">
        <span className="quiz-attempts">
          {phase === 'feedback' || resolved
            ? `Attempts used: ${attempts}/${maxAttempts}`
            : `Attempts remaining: ${remainingAttempts}/${maxAttempts}`}
        </span>
        <span className="quiz-attempt-dots" aria-hidden="true">
          {Array.from({ length: maxAttempts }).map((_, i) => (
            <span
              key={i}
              className={`attempt-dot ${i < attempts ? 'used' : ''}`}
            />
          ))}
        </span>
      </div>

      <h2 className="quiz-question">{question.question}</h2>

      <div className="quiz-answers">
        {question.options.map((answer, index) => {
          let state = ''
          if (locked && lastAnswer !== null) {
            const revealCorrect = wasCorrect || attempts >= maxAttempts
            if (answer === question.correctAnswer && revealCorrect) state = 'correct'
            else if (answer === lastAnswer && !wasCorrect) state = 'wrong'
          }
          return (
            <button
              key={answer}
              type="button"
              className={`quiz-answer ${state}`}
              onClick={() => onAnswer(answer)}
              disabled={locked}
            >
              <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
              {answer}
            </button>
          )
        })}
      </div>

      {/* progressive hints — one per wrong attempt, never the answer */}
      {hintsUsed > 0 && phase !== 'resolved' && (
        <ul className="hints-list">
          {question.hints.slice(0, hintsUsed).map((hint, i) => (
            <li key={i}>💡 Hint {i + 1}: {hint}</li>
          ))}
        </ul>
      )}

      {/* feedback box */}
      {phase === 'feedback' && (
        <div className={`quiz-feedback ${wasCorrect ? 'good' : 'oops'}`}>
          <p>
            {wasCorrect
              ? `✅ Correct! ${riderName ?? 'The rider'} boards the bus and takes the ${riderSeat}.`
              : finalFail
                ? `❌ All ${maxAttempts} attempts used. The correct answer was "${question.correctAnswer}". ${riderName ?? 'The rider'} stays at the stop.`
                : `❌ Not quite — here's a hint before your next try. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} left.`}
          </p>

          {/* explanation: always shown once resolved (correct or final fail) */}
          {(wasCorrect || finalFail) && (
            <p className="quiz-explanation">
              <strong>Why:</strong> {question.explanation}
            </p>
          )}

          {wasCorrect || finalFail ? (
            <button type="button" className="btn btn-green btn-sm" onClick={onAcknowledge}>
              Continue →
            </button>
          ) : (
            <button type="button" className="btn btn-blue btn-sm" onClick={onAcknowledge}>
              Try again with a hint
            </button>
          )}
        </div>
      )}

      {/* resolved: move on */}
      {phase === 'resolved' && (
        <div className="quiz-resolved">
          <div className="quiz-resolved-note">
            <Character size={44} color="#6cbf6a" mood="excited" />
            <p>
              {wasCorrect
                ? 'Question solved — on to the next rider!'
                : 'Question closed. The next rider is stepping up.'}
            </p>
          </div>
          <button type="button" className="btn btn-coral" onClick={onNextQuestion}>
            Next question →
          </button>
        </div>
      )}
    </section>
  )
}
