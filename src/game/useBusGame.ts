/* ============================================================
   useBusGame — React wrapper around the pure bus logic.

   Preference randomization rule: preferences are rolled ONCE
   per genuine new session and stored in sessionStorage, so
   re-renders and page refreshes keep the same assignment.
   A new session (new sessionId) rolls new preferences.

   Bus Boarding Challenge flow: each correct answer boards the
   next waiting character. A wrong question boards nobody and
   the game simply continues with a new question — no losing,
   the bus departs only when all 10 boarded.
   ============================================================ */
import { useCallback, useRef, useState } from 'react'
import type { BusGameState } from './types'
import { MOCK_PREFERENCES } from './providers'
import { waitingCharacters } from '../data/mockData'
import {
  createSession,
  beginRequest,
  resolveRequest,
  isComplete,
  isGameOver,
} from './busLogic'
const STORAGE_KEY = 'seatquest-bus-session'

interface StoredSession {
  sessionId: number
  preferences: Record<string, string>
  subject: string
  difficulty: string
}

/** roll a fresh random seat preference for every character */
function rollPreferences(): Record<string, string> {
  const shuffled = [...MOCK_PREFERENCES].sort(() => Math.random() - 0.5)
  const assignment: Record<string, string> = {}
  waitingCharacters.forEach((character, i) => {
    assignment[character.id] = shuffled[i % shuffled.length]
  })
  return assignment
}

/** load the persisted session, or null if none / different subject */
function loadStored(subject: string, difficulty: string): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredSession
    // reuse only if it is genuinely the same session
    if (parsed.subject === subject && parsed.difficulty === difficulty) {
      return parsed
    }
  } catch {
    // corrupted storage → start fresh
  }
  return null
}

export function useBusGame(subject: string, difficulty: string) {
  /* ---------- create or restore the session ONCE ---------- */
  const [state, setState] = useState<BusGameState>(() => {
    const stored = loadStored(subject, difficulty)
    if (stored) {
      return createSession(stored.sessionId, subject, difficulty, stored.preferences)
    }
    const fresh: StoredSession = {
      sessionId: Date.now(),
      preferences: rollPreferences(),
      subject,
      difficulty,
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
    } catch {
      // storage unavailable (private mode) — game still works, just not persisted
    }
    return createSession(fresh.sessionId, subject, difficulty, fresh.preferences)
  })

  /* a ref mirrors the latest state so the action callbacks always
     call the pure functions with the current state */
  const stateRef = useRef(state)
  stateRef.current = state

  /* ---------- actions (all delegate to the pure functions) ---------- */

  /** the next waiting rider steps forward (also used to start the game) */
  const callNextRider = useCallback(() => {
    setState(beginRequest(stateRef.current))
  }, [])

  /** called by the quiz engine when a question is resolved:
      correct boards one rider, wrong boards nobody — then the
      next rider's question begins automatically */
  const quizResolved = useCallback((quizCorrect: boolean) => {
    let next = resolveRequest(stateRef.current, quizCorrect)
    if (!isGameOver(next)) {
      next = beginRequest(next)
    }
    setState(next)
  }, [])

  const restart = useCallback(() => {
    const fresh: StoredSession = {
      sessionId: Date.now(), // genuinely new session → new preferences
      preferences: rollPreferences(),
      subject,
      difficulty,
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
    } catch {
      // ignore
    }
    setState(createSession(fresh.sessionId, subject, difficulty, fresh.preferences))
  }, [subject, difficulty])

  return {
    state,
    seatsFilled: state.seats.filter((s) => s !== null).length,
    waitingCount: state.waiting.length,
    completed: isComplete(state),
    gameOver: isGameOver(state),
    callNextRider,
    quizResolved,
    restart,
  }
}
