/* QuizCard — displays one question, tracks attempts + hints,
   and renders feedback. Pure presentation: all rules live in
   the useQuizEngine hook. */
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
  onAnswer: (answer: string) => void
  onAcknowledge: () => void
  onRevealExplanation: () => void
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
    onAnswer,
    onAcknowledge,
    onRevealExplanation,
    onNextQuestion,
  } = props

  const locked = phase !== 'unanswered'
  const resolved = phase === 'resolved'

  return (
    <section className="sticker quiz-card">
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
            if (answer === question.correctAnswer) state = 'correct'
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
          {question.hints.slice(0, phase === 'feedback' && !wasCorrect ? hintsUsed : hintsUsed).map(
            (hint, i) => (
              <li key={i}>💡 Hint {i + 1}: {hint}</li>
            ),
          )}
        </ul>
      )}

      {/* feedback box */}
      {phase === 'feedback' && (
        <div className={`quiz-feedback ${wasCorrect ? 'good' : 'oops'}`}>
          <p>
            {wasCorrect
              ? '✅ Correct! You earned a boarding opportunity!'
              : attempts >= maxAttempts
                ? `❌ That was the last attempt. The correct answer was "${question.correctAnswer}".`
                : `❌ Not quite — hint ${hintsUsed} may help. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} left.`}
          </p>

          {!showExplanation && (
            <button type="button" className="btn btn-cream btn-sm" onClick={onRevealExplanation}>
              Explain the answer
            </button>
          )}

          {showExplanation && (
            <p className="quiz-explanation">
              <strong>Why:</strong> {question.explanation}
            </p>
          )}

          {wasCorrect ? (
            <button type="button" className="btn btn-green btn-sm" onClick={onAcknowledge}>
              Board a rider →
            </button>
          ) : attempts >= maxAttempts ? (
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
                ? 'Question solved — head to the bus stop to use your boarding opportunity!'
                : 'Question closed. Answer the next one to earn a boarding opportunity.'}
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
