/* StudyGame — quiz logic + bus game, fully working with MOCK data.

   🔄 Provider switch: the ACTIVE_PROVIDER line below is the only
   place that decides where questions come from. It currently uses
   the MockQuestionProvider (local data, no API calls). A future
   Gemini provider will implement the same QuestionProvider
   interface — swap the line and everything else keeps working.
   The OpenAI-backed questionService remains untouched for later.

   Bus Boarding Challenge flow: 10 characters wait with 10 empty
   seats. Each CORRECT answer (within 3 attempts, hints after
   every wrong try) boards ONE character into a seat. A wrong
   question boards nobody — a new question is presented instead.
   Questions keep coming until all 10 boarded, then the bus
   departs. 🚌 */
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { subjects } from '../data/mockData'
import { useQuizEngine } from '../game/useQuizEngine'
import { useBusGame } from '../game/useBusGame'
import { MockQuestionProvider } from '../game/providers'
import QuizCard from '../components/game/QuizCard'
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

  // when a question resolves, tell the bus game (boards one rider or none)
  useEffect(() => {
    quiz.setOnResolved(bus.quizResolved)
  })

  // game flow driver:
  // - if no rider is active but characters are waiting (game start / restart),
  //   call the next rider up
  useEffect(() => {
    if (!bus.state.request && bus.state.waiting.length > 0) {
      bus.callNextRider()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bus.state.sessionId, bus.state.request])

  // whenever a NEW rider becomes active, load a fresh question for them
  const loadedForRider = useRef<string | null>(null)
  const activeRiderKey = bus.state.request
    ? `${bus.state.sessionId}-${bus.state.request.characterId}`
    : null
  useEffect(() => {
    if (activeRiderKey && loadedForRider.current !== activeRiderKey) {
      loadedForRider.current = activeRiderKey
      quiz.loadNextQuestion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRiderKey])

  /* ---------- completion screen (only ending: everyone boarded) ---------- */
  if (bus.completed) {
    return (
      <CompletionCard
        seats={bus.state.seats}
        guessStats={bus.state.guessStats}
        quizStats={quiz.stats}
        onRestart={() => {
          bus.restart()
          quiz.loadNextQuestion()
          bus.callNextRider()
        }}
      />
    )
  }

  /* ---------- loading state (while fetching the next question) ---------- */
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
  const request = bus.state.request
  const boarded = bus.seatsFilled

  return (
    <div className="study container">
      <header className="study-header">
        <h1 className="study-title">Quiz <em>stop</em></h1>
        <p className="study-meta">
          {subjectInfo?.emoji} {subjectInfo?.name} · {difficulty}
        </p>
        <span className="counter-pill counter-filled boarding-progress-pill">
          🚌 {boarded}/{bus.state.seats.length} boarded
        </span>
        <Flower size={34} color="#ff7fa8" className="study-flower" />
      </header>

      <div className="study-grid">
        {/* ---- left column: the quiz ---- */}
        <div className="game-left">
          {/* the current rider's question */}
          {request && quiz.question && (
            <QuizCard
              question={quiz.question}
              phase={quiz.phase}
              attempts={quiz.attempts}
              remainingAttempts={quiz.remainingAttempts}
              maxAttempts={quiz.maxAttempts}
              lastAnswer={quiz.lastAnswer}
              wasCorrect={quiz.wasCorrect}
              hintsUsed={quiz.hintsUsed}
              riderName={riderNameOf(request.characterId)}
              riderSeat={request.preferredSeat}
              onAnswer={quiz.answer}
              onAcknowledge={quiz.acknowledge}
              onNextQuestion={quiz.loadNextQuestion}
            />
          )}
        </div>

        {/* ---- right column: the bus scene ---- */}
        <BusScene
          seats={bus.state.seats}
          waiting={bus.state.waiting}
          preferences={bus.state.preferences}
          hasRider={request !== null}
          justBoarded={bus.state.lastBoardedId}
        />
      </div>
    </div>
  )
}

/* resolve a character id to its display name */
function riderNameOf(characterId: string): string {
  return CHARACTER_NAMES[characterId] ?? characterId
}

const CHARACTER_NAMES: Record<string, string> = {
  mai: 'Pixie',
  leo: 'Bumble',
  zara: 'Twinkle',
  sam: 'Waffles',
  adli: 'Doodle',
  nina: 'Marshmallow',
  omar: 'Pip',
  priya: 'Giggles',
  qistina: 'Snowdrop',
  ravi: 'Sunny',
}
