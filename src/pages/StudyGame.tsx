/* StudyGame — quiz logic + bus game, fully working with MOCK data.

   🔄 Provider switch: the ACTIVE_PROVIDER line below is the only
   place that decides where questions come from. It currently uses
   the MockQuestionProvider (local data, no API calls). A future
   Gemini provider will implement the same QuestionProvider
   interface — swap the line and everything else keeps working.
   The OpenAI-backed questionService remains untouched for later.

   Flow: each waiting rider asks for their preferred seat and one
   question → 3 attempts with hints after every wrong answer →
   correct = rider boards their preferred seat; all 3 wrong =
   rider left behind (bus can't take off) → repeat for every
   rider. All board = the bus takes off! 🚌 */
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { subjects } from '../data/mockData'
import { useQuizEngine } from '../game/useQuizEngine'
import { useBusGame } from '../game/useBusGame'
import { MockQuestionProvider } from '../game/providers'
import QuizCard from '../components/game/QuizCard'
import RequestCard from '../components/game/RequestCard'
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

  // when a question resolves, tell the bus game (boards or leaves behind the rider)
  useEffect(() => {
    quiz.setOnResolved(bus.quizResolved)
  })

  /* ---------- win / lose screens (but let the boarding result
     + explanation show first if a rider was just resolved) ---------- */
  if (bus.gameOver && !bus.state.feedback) {
    return (
      <CompletionCard
        won={bus.completed}
        seats={bus.state.seats}
        leftBehind={bus.state.leftBehind}
        guessStats={bus.state.guessStats}
        quizStats={quiz.stats}
        onRestart={() => {
          bus.restart()
          quiz.loadNextQuestion()
        }}
      />
    )
  }

  /* ---------- loading state (only while fetching a rider's question;
     before any rider is called, the call-rider banner shows instead) ---------- */
  if (quiz.phase === 'loading' && bus.state.request) {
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
        {/* ---- left column: boarding result + quiz ---- */}
        <div className="game-left">
          {/* boarding result waiting to be dismissed */}
          {bus.state.feedback && (
            <RequestCard feedback={bus.state.feedback} onDismiss={bus.dismiss} />
          )}

          {/* "next rider steps up" banner */}
          {!request && !bus.state.feedback && (
            <section className="sticker ticket-ready-card">
              <p>👋 <strong>A rider is waiting to board!</strong> Call them up to hear their seat request.</p>
              <button
                type="button"
                className="btn btn-yellow"
                onClick={() => {
                  bus.callNextRider()
                  quiz.loadNextQuestion()
                }}
              >
                Call the next rider →
              </button>
            </section>
          )}

          {/* the rider's question (hidden while the next one loads) */}
          {request && quiz.question && quiz.phase !== 'loading' && (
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
          leftBehind={bus.state.leftBehind}
          preferences={bus.state.preferences}
          hasRider={request !== null}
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
