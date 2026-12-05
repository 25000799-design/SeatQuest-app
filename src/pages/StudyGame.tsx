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
import { useLocation, useNavigate } from 'react-router-dom'
import { subjects } from '../data/mockData'
import { useQuizEngine } from '../game/useQuizEngine'
import { usePuzzleGame } from '../game/usePuzzleGame'
import { recordGame } from '../game/gameStats'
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
  const navigate = useNavigate()
  const session = (location.state as SessionState | null) ?? {}
  const subject = session.subject ?? 'biology'
  const difficulty = session.difficulty ?? 'easy'

  const quiz = useQuizEngine(ACTIVE_PROVIDER, subject, difficulty)
  const puzzle = usePuzzleGame()

  const subjectInfo = subjects.find((s) => s.id === subject)
  const recordedRef = useRef(false)

  /* record the completed game ONCE when the 10th passenger boards */
  useEffect(() => {
    if (puzzle.departing && !recordedRef.current) {
      recordedRef.current = true
      const answered = quiz.stats.correctFirstTry + quiz.stats.correctLaterTry
      recordGame({
        subject,
        subjectName: subjectInfo?.name ?? subject,
        scorePercent: quiz.stats.questionsAnswered
          ? Math.round((answered / quiz.stats.questionsAnswered) * 100)
          : 0,
        boarded: puzzle.boarded,
        questionsAnswered: quiz.stats.questionsAnswered,
        correctAnswers: answered,
      })
    }
  }, [puzzle.departing])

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
        onPlayAgain={() => navigate('/dashboard')}
        onShowProgress={() => navigate('/progress')}
      />
    )
  }

  /* characters lookup for the bus interior */
  const characterMap: Record<string, { name: string; color: string; emoji: string }> = {}
  puzzle.passengers.forEach((p) => { characterMap[p.id] = { name: p.name, color: p.color, emoji: p.emoji } })
  puzzle.waiting.forEach((p) => { characterMap[p.id] = { name: p.name, color: p.color, emoji: p.emoji } })

  return (
    <div className="study container puzzle-screen">
      {/* ---------- top-center: dot journey tracker ---------- */}
      <header className="puzzle-header">
        <div className="journey-tracker" aria-label={`Boarding progress ${puzzle.boarded} of 10`}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={`journey-dot ${i < puzzle.boarded ? 'done' : ''} ${i === puzzle.boarded ? 'next' : ''}`}
            />
          ))}
          <span className="journey-count">{puzzle.boarded}/10</span>
        </div>
      </header>

      {/* ---------- middle: bus (left, hero) + bus stop (right) ---------- */}
      <div className="puzzle-stage">
        <div className="bus-stage">
          {/* speech bubble above the bus, like the reference */}
          <div className="speech-bubble">
            {puzzle.seatPickActive
              ? puzzle.request?.text
              : 'Answer my question to help me board!'}
            <span className="speech-tail" aria-hidden="true" />
          </div>

          <div className="bus-hero">
            <BusInterior
              bus={puzzle.bus}
              characters={characterMap}
              seatPickActive={puzzle.seatPickActive}
              selection={puzzle.selection}
              lastBoardedSeat={
                puzzle.passengers.find((p) => p.phase === 'boarding')?.animatingSeat ?? null
              }
              onSelectSeat={puzzle.selectSeat}
            />
          </div>
        </div>

        {/* bus stop on the right with a sign pole */}
        <div className="bus-stop-side">
          <div className="stop-sign" aria-hidden="true">
            <span className="stop-sign-icon">🚏</span>
            <span className="stop-sign-text">BUS<br />STOP</span>
          </div>

          {/* the rider currently requesting — steps forward at the stop */}
          {puzzle.current && (
            <div className="current-rider">
              <div className="current-rider-char">
                <Character
                  size={64}
                  color={puzzle.current.color}
                  mood={puzzle.seatPickActive ? 'excited' : 'happy'}
                />
                <span className="current-rider-name">{puzzle.current.name}</span>
              </div>
              <span className="current-rider-label">answering now</span>
            </div>
          )}

          <div className="queue-wrap">
            <p className="queue-count">
              {puzzle.waiting.length} waiting
            </p>
            <div className="queue-grid">
              {puzzle.waiting.map((p, i) => (
                <div
                  key={p.id}
                  className={`queue-char ${i < 10 ? 'original' : 'replacement'}`}
                  style={{ animationDelay: `${(i % 4) * 0.35}s` }}
                >
                  <Character size={40} color={p.color} mood="happy" />
                  <span className="waiting-name">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- bottom-left: dialogue card + notebook ---------- */}
      <div className="puzzle-bottom">
        <div className="puzzle-left">
          {/* seat-pick: dialogue card with checkbox rows (reference style) */}
          {puzzle.seatPickActive && puzzle.request && (
            <section className="request-card">
              <h3 className="request-name">
                {puzzle.current?.name}
                <span className="request-tag">{puzzle.current?.isOriginal ? 'student' : 'new'}</span>
              </h3>
              <ul className="request-list">
                <li className="request-item checked">
                  <span className="request-checkbox" aria-hidden="true">{puzzle.selection ? '☑' : '☐'}</span>
                  {puzzle.selection
                    ? `Seat ${puzzle.selection} selected`
                    : puzzle.request.text}
                </li>
                <li className="request-item muted">
                  <span className="request-checkbox" aria-hidden="true">☐</span>
                  {puzzle.request.hint}
                </li>
              </ul>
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

        {/* bottom-right: notebook-style scoreboard */}
        <aside className="notebook-card">
          <div className="notebook-spiral" aria-hidden="true" />
          <p className="notebook-title">Trip notes</p>
          <p className="notebook-line"><span>🚌 Boarded</span><strong>{puzzle.boarded}/10</strong></p>
          <p className="notebook-line"><span>🚏 Queue</span><strong>{puzzle.waiting.length}</strong></p>
          <p className="notebook-line"><span>✅ Correct</span><strong>{quiz.stats.correctFirstTry + quiz.stats.correctLaterTry}</strong></p>
          <p className="notebook-line"><span>✏️ Attempts</span><strong>{quiz.stats.wrongAttempts}</strong></p>
        </aside>
      </div>
    </div>
  )
}
