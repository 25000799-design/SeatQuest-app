/* StudyGame — quiz logic + bus game, fully working with MOCK data.

   🔄 Provider switch: the ACTIVE_PROVIDER line below is the only
   place that decides where questions come from. It currently uses
   the MockQuestionProvider (local data, no API calls). A future
   Gemini provider will implement the same QuestionProvider
   interface — swap the line and everything else keeps working.
   The OpenAI-backed questionService remains untouched for later.

   Flow: answer question → correct = boarding opportunity →
   guess the character's preference → correct = seat filled →
   repeat until all 5 seats are occupied. 🚌 */
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { subjects } from '../data/mockData'
import { useQuizEngine } from '../game/useQuizEngine'
import { useBusGame } from '../game/useBusGame'
import { MockQuestionProvider } from '../game/providers'
import QuizCard from '../components/game/QuizCard'
import PreferenceCard from '../components/game/PreferenceCard'
import BusScene from '../components/game/BusScene'
import CompletionCard from '../components/game/CompletionCard'
import { Flower } from '../components/illustrations/Doodles'
import './StudyGame.css'

/* ================= PROVIDER SWITCH ================= */
const ACTIVE_PROVIDER = new MockQuestionProvider()
/* =================================================== */

/* what the Dashboard passes us through navigation */
interface SessionState {
  subject?: string
  difficulty?: string
}

export default function StudyGame() {
  const location = useLocation()
  const navigate = useNavigate()
  const session = (location.state as SessionState | null) ?? {}

  // fall back to the first subject + easy if someone opens /study directly
  const subject = subjects.find((s) => s.id === session.subject)?.id ?? subjects[0].id
  const difficulty = session.difficulty ?? 'easy'
  const subjectInfo = subjects.find((s) => s.id === subject)

  /* ---------- the two engines, wired together ---------- */
  const quiz = useQuizEngine(ACTIVE_PROVIDER, subject, difficulty)
  const bus = useBusGame(subject, difficulty)

  // when a question resolves, tell the bus game (awards the opportunity)
  useEffect(() => {
    quiz.setOnResolved(bus.quizResolved)
  })

  /* ---------- completion screen ---------- */
  if (bus.completed) {
    return (
      <CompletionCard
        seats={bus.state.seats}
        guessStats={bus.state.guessStats}
        quizStats={quiz.stats}
        onRestart={() => {
          bus.restart()
          quiz.loadNextQuestion()
        }}
      />
    )
  }

  /* ---------- loading state ---------- */
  if (quiz.phase === 'loading') {
    return (
      <div className="study container">
        <header className="study-header">
          <h1 className="study-title">Quiz <em>stop</em></h1>
          <p className="study-meta">{subjectInfo?.emoji} {subjectInfo?.name} · {difficulty}</p>
        </header>
        <div className="loading-card sticker text-center">
          <div className="loading-bus quiz-loading-bus" />
          <p className="loading-text">Driving to the question factory… 🚌</p>
          <div className="loading-track" aria-hidden="true">
            <div className="loading-fill" />
          </div>
        </div>
      </div>
    )
  }

  /* ---------- provider error ---------- */
  if (quiz.loadError && !quiz.question) {
    return (
      <div className="study container">
        <header className="study-header">
          <h1 className="study-title">Quiz <em>stop</em></h1>
        </header>
        <div className="sticker error-card text-center">
          <h2 className="error-title">Uh oh, wrong turn! 🛑</h2>
          <p className="error-text">{quiz.loadError}</p>
          <div className="error-actions">
            <button type="button" className="btn btn-coral" onClick={() => quiz.loadNextQuestion()}>
              Try again
            </button>
            <button type="button" className="btn btn-cream" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ---------- the game screen ---------- */
  return (
    <div className="study container">
      <header className="study-header">
        <h1 className="study-title">Quiz <em>stop</em></h1>
        <p className="study-meta">
          {subjectInfo?.emoji} {subjectInfo?.name} · {difficulty}
        </p>
        <Flower size={34} color="#ff7fa8" className="study-flower" />
      </header>

      <div className="study-grid">
        {/* ---- left column: quiz + boarding pass ---- */}
        <div className="game-left">
          {/* the active preference guess OR its pending feedback */}
          {(bus.state.active || bus.state.feedbackPending) && bus.state.feedback && (
            <PreferenceCard
              active={bus.state.active ?? {
                characterId: bus.state.feedback.characterId,
                choices: [bus.state.feedback.chosen, bus.state.feedback.correctPreference] as [string, string],
              }}
              feedback={bus.state.feedback}
              feedbackPending={bus.state.feedbackPending}
              onGuess={bus.guess}
              onDismiss={bus.dismiss}
            />
          )}

          {/* "boarding opportunity earned" banner when the guess is not yet started */}
          {bus.state.opportunity === 'active' && !bus.state.active && !bus.state.feedbackPending && (
            <section className="sticker ticket-ready-card">
              <p>🎟️ <strong>Boarding opportunity earned!</strong></p>
              <button type="button" className="btn btn-yellow" onClick={bus.beginBoarding}>
                Present the next rider →
              </button>
            </section>
          )}

          {/* the quiz itself */}
          {quiz.question && (
            <QuizCard
              question={quiz.question}
              phase={quiz.phase}
              attempts={quiz.attempts}
              remainingAttempts={quiz.remainingAttempts}
              maxAttempts={quiz.maxAttempts}
              lastAnswer={quiz.lastAnswer}
              wasCorrect={quiz.wasCorrect}
              showExplanation={quiz.showExplanation}
              hintsUsed={quiz.hintsUsed}
              onAnswer={quiz.answer}
              onAcknowledge={quiz.acknowledge}
              onRevealExplanation={quiz.revealExplanation}
              onNextQuestion={quiz.loadNextQuestion}
            />
          )}
        </div>

        {/* ---- right column: the bus scene ---- */}
        <BusScene
          seats={bus.state.seats}
          waiting={bus.state.waiting}
          hasOpportunity={bus.state.opportunity === 'active'}
        />
      </div>
    </div>
  )
}
