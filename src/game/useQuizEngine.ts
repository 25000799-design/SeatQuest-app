/* ============================================================
   useQuizEngine — the quiz state machine, completely separate
   from the bus game and from any question source.

   Flow: unanswered → (wrong answer: attempts++) → resolved
   Max 3 attempts. Wrong answers reveal progressive hints.
   On the 3rd wrong attempt the answer is revealed.
   A resolved question can never be answered again.

   It communicates quiz outcomes to the outside world through
   the onResolved callback (used to award boarding opportunities).
   ============================================================ */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Question, QuestionProvider } from './types'

const MAX_ATTEMPTS = 3

export interface QuizStats {
  questionsAnswered: number
  correctFirstTry: number
  correctLaterTry: number
  wrongAttempts: number
}

type Phase = 'loading' | 'unanswered' | 'feedback' | 'resolved'

export function useQuizEngine(provider: QuestionProvider, subject: string, difficulty: string) {
  const [question, setQuestion] = useState<Question | null>(null)
  const [phase, setPhase] = useState<Phase>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [lastAnswer, setLastAnswer] = useState<string | null>(null)
  const [wasCorrect, setWasCorrect] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const [stats, setStats] = useState<QuizStats>({
    questionsAnswered: 0,
    correctFirstTry: 0,
    correctLaterTry: 0,
    wrongAttempts: 0,
  })

  const askedIds = useRef<string[]>([])
  // callbacks are stored in a ref so the effect below doesn't re-run
  const onResolvedRef = useRef<((correct: boolean) => void) | null>(null)
  onResolvedRef.current = null // set by the owner each render (see useBusGame wiring)

  /* load the next question from the provider */
  const loadNextQuestion = useCallback(async () => {
    setPhase('loading')
    setLoadError(null)
    setAttempts(0)
    setLastAnswer(null)
    setShowExplanation(false)
    setWasCorrect(false)
    try {
      const q = await provider.getQuestion({ subject, difficulty, excludeIds: askedIds.current })
      askedIds.current.push(q.id)
      setQuestion(q)
      setPhase('unanswered')
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Could not load the next question.',
      )
    }
  }, [provider, subject, difficulty])

  /* first question on mount */
  useEffect(() => {
    loadNextQuestion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* attempt an answer — guarded against double clicks and
     answering a resolved question */
  const answer = useCallback(
    (selected: string) => {
      if (phase !== 'unanswered' || !question) return
      if (attempts >= MAX_ATTEMPTS) return

      const correct = selected === question.correctAnswer
      const nextAttempts = attempts + 1
      setAttempts(nextAttempts)
      setLastAnswer(selected)

      if (correct) {
        setWasCorrect(true)
        setPhase('feedback')
        setStats((s) => ({
          questionsAnswered: s.questionsAnswered + 1,
          correctFirstTry: nextAttempts === 1 ? s.correctFirstTry + 1 : s.correctFirstTry,
          correctLaterTry: nextAttempts > 1 ? s.correctLaterTry + 1 : s.correctLaterTry,
          wrongAttempts: s.wrongAttempts,
        }))
      } else if (nextAttempts >= MAX_ATTEMPTS) {
        // final attempt wrong: resolve without a boarding opportunity
        setWasCorrect(false)
        setPhase('feedback')
        setStats((s) => ({
          questionsAnswered: s.questionsAnswered + 1,
          correctFirstTry: s.correctFirstTry,
          correctLaterTry: s.correctLaterTry,
          wrongAttempts: s.wrongAttempts + 1,
        }))
      } else {
        // wrong but attempts remain: brief feedback, then retry
        setWasCorrect(false)
        setPhase('feedback')
        setStats((s) => ({
          ...s,
          wrongAttempts: s.wrongAttempts + 1,
        }))
        // return to answering after showing the hint (Continue button drives this)
      }
    },
    [phase, question, attempts],
  )

  /* the student acknowledged the feedback:
     - correct → mark resolved and notify the bus game
     - wrong with attempts left → back to unanswered (hint stays visible)
     - wrong on final attempt → mark resolved, no opportunity */
  const acknowledge = useCallback(() => {
    if (phase !== 'feedback' || !question) return
    if (wasCorrect) {
      setPhase('resolved')
      onResolvedRef.current?.(true)
    } else if (attempts >= MAX_ATTEMPTS) {
      setPhase('resolved')
      onResolvedRef.current?.(false)
    } else {
      setPhase('unanswered')
    }
  }, [phase, question, wasCorrect, attempts])

  const revealExplanation = useCallback(() => setShowExplanation(true), [])

  const remainingAttempts = MAX_ATTEMPTS - attempts
  const hintsUsed = Math.min(attempts, question?.hints.length ?? 0)

  return {
    question,
    phase,
    loadError,
    attempts,
    remainingAttempts,
    maxAttempts: MAX_ATTEMPTS,
    lastAnswer,
    wasCorrect,
    showExplanation,
    hintsUsed,
    stats,
    loadNextQuestion,
    answer,
    acknowledge,
    revealExplanation,
    setOnResolved: (cb: (correct: boolean) => void) => {
      onResolvedRef.current = cb
    },
  }
}
