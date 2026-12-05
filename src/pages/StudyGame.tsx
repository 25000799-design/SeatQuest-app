/* StudyGame — the ONE-SCREEN Bus Boarding Challenge.

   Layout (single continuous screen, no page navigation):
   ┌ header: title + boarding progress ┐
   │ left:  MCQ card (3 attempts + hints) │
   │ right: bus interior (clickable during seat pick) │
   │ bottom: bus stop queue            │

   Flow per rider (fully automatic):
   MCQ correct → empty seats become clickable → pick the seat
   matching their request → board animation → next rider & new
   question appear in the SAME spots. MCQ wrong ×3 → rider
   leaves, a replacement joins the queue, next question loads. */
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useQuizEngine } from '../game/useQuizEngine'
import { usePuzzleGame } from '../game/usePuzzleGame'
import { MockQuestionProvider } from '../game/providers'
import QuizCard from '../components/game/QuizCard'
import BusInterior from '../components/game/BusInterior'
import CompletionCard from '../components/game/CompletionCard'
import { Character } from '../components/illustrations/Doodles'
import './StudyGame.css'

/* ================= PROVIDER SWITCH ================= */
const ACTIVE_PROVIDER = new MockQuestionProvider()
/* =================================================== */

interface SessionState {
  subject?: string
  difficulty?: string
}

export default function StudyGame() {
  const location = useLocation()
  const session = (location.state as SessionState | null) ?? {}
  const subject = session.subject ?? 'biology'
  const difficulty = session.difficulty ?? 'easy'

  const quiz = useQuizEngine(ACTIVE_PROVIDER, subject, difficulty)
  const puzzle = usePuzzleGame()

  /* wire quiz results into the puzzle: correct → seat pick, wrong → rider leaves */
  useEffect(() => {
    quiz.setOnResolved(puzzle.quizResolved)
  })

  /* game start + question loading driver:
     whenever a new current rider exists without a loaded question, load one */
  const loadedFor = useRef<string | null>(null)
  const currentKey = puzzle.current ? `${puzzle.current.id}` : null
  useEffect(() => {
    puzzle.start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (puzzle.current && puzzle.current.phase === 'current' && loadedFor.current !== currentKey) {
      loadedFor.current = currentKey
      quiz.loadNextQuestion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey])

  /* settle animations: after boarding/leaving CSS plays, advance the turn */
  useEffect(() => {
    const animating =
      puzzle.passengers.some((p) => p.phase === 'boarding' || p.phase === 'leaving')
    if (!animating) return
    const t = setTimeout(() => puzzle.settle(), 1300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.passengers])

  /* ---------- completion: exactly 10 boarded ---------- */
  if (puzzle.departing) {
    return (
      <CompletionCard
        seats={Object.entries(puzzle.bus).filter(([, v]) => v).map(([, v]) => v as string)}
        guessStats={{ boarded: puzzle.boarded, leftBehind: 0 }}
        quizStats={quiz.stats}
        onRestart={() => {
          loadedFor.current = null
          puzzle.restart()
        }}
      />
    )
  }

  /* characters lookup for the bus interior */
  const characterMap: Record<string, { name: string; color: string; emoji: string }> = {}
  puzzle.passengers.forEach((p) => { characterMap[p.id] = { name: p.name, color: p.color, emoji: p.emoji } })
  puzzle.waiting.forEach((p) => { characterMap[p.id] = { name: p.name, color: p.color, emoji: p.emoji } })

  return (
    <div className="study container puzzle-screen">
      {/* ---------- header: journey progress (notebook strip) ---------- */}
      <header className="study-header puzzle-header">
        <div className="journey-tag">
          <span className="journey-pencil" aria-hidden="true">✏️</span>
          <span className="journey-text">SeatQuest · Boarding Challenge</span>
        </div>
        <div className="boarding-progress" aria-label={`Boarding progress ${puzzle.boarded} of 10`}>
          <div
            className="boarding-progress-fill"
            style={{ width: `${(puzzle.boarded / 10) * 100}%` }}
          />
          <span className="boarding-progress-label">🚌 {puzzle.boarded}/10 boarded</span>
        </div>
      </header>

      {/* ---------- hero: the bus interior inside a bus shell ---------- */}
      <div className="bus-hero">
        <BusInterior
        bus={puzzle.bus}
        characters={characterMap}
        seatPickActive={puzzle.seatPickActive}
        selection={puzzle.selection}
        validSeats={puzzle.seatPickActive ? (puzzle.request?.validSeats ?? null) : null}
        lastBoardedSeat={
          puzzle.passengers.find((p) => p.phase === 'boarding')?.animatingSeat ?? null
        }
        onSelectSeat={puzzle.selectSeat}
        />
      </div>

      {/* ---------- bottom row: request card (left) + queue (right) ---------- */}
      <div className="puzzle-bottom">
        {/* request / quiz panel — styled like a dialogue card */}
        <div className="puzzle-left">
          {/* seat-pick phase: the rider's request card */}
          {puzzle.seatPickActive && puzzle.request && (
            <section className="sticker request-card tilt-left">
              <h3 className="request-name">{puzzle.current?.name} <span className="request-flag">asks</span></h3>
              <p className="request-text">“{puzzle.request.text}”</p>
              <p className="request-hint">💡 Hint: {puzzle.request.hint}</p>
              {puzzle.seatFeedback && (
                <div className={`quiz-feedback ${puzzle.seatFeedback.correct ? 'good' : 'oops'}`}>
                  <p>{puzzle.seatFeedback.message}</p>
                </div>
              )}
              {puzzle.selection && (
                <button type="button" className="btn btn-violet" onClick={puzzle.confirmSeat}>
                  Confirm seat {puzzle.selection} →
                </button>
              )}
            </section>
          )}

          {/* MCQ quiz card (3 attempts + hints) */}
          {puzzle.current && quiz.question && quiz.phase !== 'resolved' && (
            <QuizCard
              question={quiz.question}
              phase={quiz.phase}
              attempts={quiz.attempts}
              remainingAttempts={quiz.remainingAttempts}
              maxAttempts={quiz.maxAttempts}
              lastAnswer={quiz.lastAnswer}
              wasCorrect={quiz.wasCorrect}
              hintsUsed={quiz.hintsUsed}
              riderName={puzzle.current.name}
              riderSeat={null}
              onAnswer={quiz.answer}
              onAcknowledge={quiz.acknowledge}
              onNextQuestion={quiz.loadNextQuestion}
            />
          )}

          {/* quiz feedback (correct→pick seat / wrong→leaving) */}
          {puzzle.quizFeedback && !puzzle.seatPickActive && (
            <div className={`quiz-feedback sticker ${puzzle.quizFeedback.correct ? 'good' : 'oops'}`}>
              <p>{puzzle.quizFeedback.message}</p>
            </div>
          )}
        </div>

        {/* bus stop queue (right) */}
        <section className="bus-stop-queue">
          <p className="bus-stop-label">Waiting at the stop ({puzzle.waiting.length})</p>
          <div className="queue-row">
            {puzzle.waiting.slice(0, 6).map((p) => (
              <div key={p.id} className="queue-char">
                <Character size={46} color={p.color} mood="happy" />
                <span className="waiting-name">{p.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
