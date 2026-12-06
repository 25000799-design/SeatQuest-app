/* QuestionCard — bottom-left card for the student whose turn it is.

   One card, two steps, always in the same spot (nothing navigates):
     1. the multiple-choice question (3 attempts + hints)
     2. the seating request — the player picks a seat on the bus

   All rules stay in useQuizEngine / usePuzzleGame; this only displays. */
import type { useQuizEngine } from '../../game/useQuizEngine'
import type { usePuzzleGame } from '../../game/usePuzzleGame'
import StudentAvatar from './StudentAvatar'

type Quiz = ReturnType<typeof useQuizEngine>
type Puzzle = ReturnType<typeof usePuzzleGame>

interface Props {
  quiz: Quiz
  puzzle: Puzzle
}

export default function QuestionCard({ quiz, puzzle }: Props) {
  const active = puzzle.current
  /* while a rider boards or leaves, keep showing them until the next one steps up */
  const rider = active ?? puzzle.passengers.find((p) => p.phase === 'boarding' || p.phase === 'leaving') ?? null
  const q = quiz.question
  const picking = puzzle.seatPickActive && !!puzzle.request
  const locked = quiz.phase !== 'unanswered'
  const finalFail = quiz.phase === 'feedback' && !quiz.wasCorrect && quiz.attempts >= quiz.maxAttempts
  const showQuiz = !!active && !!q && quiz.phase !== 'resolved' && quiz.phase !== 'loading' && !picking

  /* between turns (boarding / leaving / loading) show what just happened */
  const note =
    puzzle.seatFeedback?.message ?? puzzle.quizFeedback?.message ?? null

  return (
    <section className="sq-question" aria-live="polite">
      <span className="sq-tape" aria-hidden="true" />

      <header className="sq-q-head">
        <span className="sq-q-avatar">
          {rider && <StudentAvatar riderId={rider.id} view="bust" mood={picking ? 'excited' : 'default'} />}
        </span>
        <div className="sq-q-who">
          <h2 className="sq-q-name">{rider ? rider.name : 'Next student'}</h2>
          <span className="sq-q-tag">{rider ? (rider.isOriginal ? 'Student' : 'New student') : 'Arriving'}</span>
        </div>
        <span className="sq-q-step">
          {picking ? 'Step 2 of 2 · Choose a seat' : 'Step 1 of 2 · Answer'}
        </span>
      </header>

      {/* ---------- step 2: seating request ---------- */}
      {picking && puzzle.request && (
        <div className="sq-q-body">
          <ul className="sq-checks">
            <li className={`sq-check ${puzzle.selection ? 'done' : ''}`}>
              <span className="sq-box" aria-hidden="true">{puzzle.selection ? '✓' : ''}</span>
              <span>{puzzle.request.text}</span>
            </li>
            <li className="sq-check hint">
              <span className="sq-box" aria-hidden="true" />
              <span>{puzzle.request.hint}</span>
            </li>
          </ul>
          {puzzle.seatFeedback && !puzzle.seatFeedback.correct && (
            <p className="sq-note oops">{puzzle.seatFeedback.message}</p>
          )}
        </div>
      )}

      {/* ---------- step 1: the question ---------- */}
      {showQuiz && q && (
        <div className="sq-q-body">
          <div className="sq-attempts">
            <span>
              {quiz.phase === 'feedback'
                ? `Attempts used: ${quiz.attempts}/${quiz.maxAttempts}`
                : `Attempts left: ${quiz.remainingAttempts}/${quiz.maxAttempts}`}
            </span>
            <span className="sq-attempt-dots" aria-hidden="true">
              {Array.from({ length: quiz.maxAttempts }).map((_, i) => (
                <i key={i} className={i < quiz.attempts ? 'used' : ''} />
              ))}
            </span>
          </div>

          <h3 className="sq-q-text">{q.question}</h3>

          <div className="sq-options">
            {q.options.map((option, i) => {
              let state = ''
              if (locked && quiz.lastAnswer !== null) {
                const reveal = quiz.wasCorrect || quiz.attempts >= quiz.maxAttempts
                if (option === q.correctAnswer && reveal) state = 'correct'
                else if (option === quiz.lastAnswer && !quiz.wasCorrect) state = 'wrong'
              }
              return (
                <button
                  key={option}
                  type="button"
                  className={`sq-option ${state}`}
                  disabled={locked}
                  onClick={() => quiz.answer(option)}
                >
                  <span className="sq-letter">{String.fromCharCode(65 + i)}</span>
                  <span>{option}</span>
                </button>
              )
            })}
          </div>

          {quiz.hintsUsed > 0 && (
            <ul className="sq-hints">
              {q.hints.slice(0, quiz.hintsUsed).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}

          {quiz.phase === 'feedback' && (
            <div className={`sq-feedback ${quiz.wasCorrect ? 'good' : 'oops'}`}>
              <p>
                {quiz.wasCorrect
                  ? `Correct! ${rider?.name} can pick a seat now.`
                  : finalFail
                    ? `The answer was "${q.correctAnswer}". ${rider?.name} will have to go.`
                    : `Not quite — here's a hint. ${quiz.remainingAttempts} attempt${quiz.remainingAttempts === 1 ? '' : 's'} left.`}
              </p>
              {(quiz.wasCorrect || finalFail) && <p className="sq-why"><b>Why:</b> {q.explanation}</p>}
              <button type="button" className={`btn btn-sm ${quiz.wasCorrect || finalFail ? 'btn-green' : 'btn-blue'}`} onClick={quiz.acknowledge}>
                {quiz.wasCorrect || finalFail ? 'Continue' : 'Try again'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------- in between: loading / boarding / leaving ---------- */}
      {!picking && !showQuiz && (
        <div className="sq-q-body">
          {quiz.loadError ? (
            <div className="sq-feedback oops">
              <p>{quiz.loadError}</p>
              <button type="button" className="btn btn-sm btn-blue" onClick={quiz.loadNextQuestion}>Try again</button>
            </div>
          ) : (
            <p className={`sq-note ${puzzle.seatFeedback?.correct || puzzle.quizFeedback?.correct ? 'good' : note ? 'oops' : 'wait'}`}>
              {note ?? 'The next student is stepping up…'}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
