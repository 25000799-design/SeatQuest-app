/* StudyGame — the ONE-SCREEN Bus Boarding Challenge.

   Layout (single continuous screen, no page navigation) — redesigned
   as an illustrated bus simulation:
   ┌ top: SeatQuest, stage, journey route, boarding count ┐
   │ stage: big bus cutaway + bus stop waiting area beside it │
   │ bottom-left: question / seating-request card            │
   │ bottom-right: confirm button, selection, progress       │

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
import { recordPartialProgress, promotePartialToGame } from '../game/gameStats'
import { GeminiQuestionProvider } from '../game/providers'
import GameStage from '../components/game/GameStage'
import JourneyBar from '../components/game/JourneyBar'
import QuestionCard from '../components/game/QuestionCard'
import ControlsCard from '../components/game/ControlsCard'
import { TARGET_PASSENGERS } from '../game/seatMap'
import CompletionCard from '../components/game/CompletionCard'
import './StudyGame.css'
import '../components/game/game-scene.css'

/* ================= PROVIDER SWITCH ================= */
/* Questions are AI-generated with Google Gemini via the Java backend
   (the key lives server-side). Fallback chain: Gemini → Java question
   bank → local mock bank, so the game always works offline. */
const ACTIVE_PROVIDER = new GeminiQuestionProvider()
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

  /** snapshot of the session so far — shared by complete & partial recording */
  function sessionRecord() {
    const answered = quiz.stats.correctFirstTry + quiz.stats.correctLaterTry
    return {
      subject,
      subjectName: subjectInfo?.name ?? subject,
      scorePercent: quiz.stats.questionsAnswered
        ? Math.round((answered / quiz.stats.questionsAnswered) * 100)
        : 0,
      boarded: puzzle.boarded,
      questionsAnswered: quiz.stats.questionsAnswered,
      correctAnswers: answered,
    }
  }

  /* record progress after EVERY answered question: one live "partial"
     record is upserted for the in-flight session, then promoted to a
     normal completed record when the 10th passenger boards. This way
     progress survives refreshes and navigating away mid-game. */
  useEffect(() => {
    if (puzzle.departing && !recordedRef.current) {
      recordedRef.current = true
      promotePartialToGame(sessionRecord())
    } else if (!puzzle.departing && quiz.stats.questionsAnswered > 0) {
      recordPartialProgress(sessionRecord())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.stats.questionsAnswered, puzzle.departing, puzzle.boarded])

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
    const t = setTimeout(() => puzzle.settle(), 2400)   // long enough for the walk to the seat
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

  return (
    <div className="sq-game">
      <div className="sq-frame">
        <JourneyBar
          boarded={puzzle.boarded}
          total={TARGET_PASSENGERS}
          subjectName={subjectInfo?.name ?? subject}
          difficulty={difficulty}
        />

        {/* the bus + the bus stop are ONE continuous illustrated scene */}
        <div className="sq-stage-scroll">
          <GameStage
            passengers={puzzle.passengers}
            bus={puzzle.bus}
            seatPickActive={puzzle.seatPickActive}
            selection={puzzle.selection}
            onSelectSeat={puzzle.selectSeat}
          />
        </div>

        <div className="sq-bottom">
          <QuestionCard quiz={quiz} puzzle={puzzle} />
          <ControlsCard
            seatPickActive={puzzle.seatPickActive}
            selection={puzzle.selection}
            lastAnswer={quiz.lastAnswer}
            boarded={puzzle.boarded}
            total={TARGET_PASSENGERS}
            waiting={puzzle.waiting.length}
            correct={quiz.stats.correctFirstTry + quiz.stats.correctLaterTry}
            wrongAttempts={quiz.stats.wrongAttempts}
            onConfirm={puzzle.confirmSeat}
          />
        </div>
      </div>
    </div>
  )
}
