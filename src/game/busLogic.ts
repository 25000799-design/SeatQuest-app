/* ============================================================
   Bus game logic — PURE functions only (no React, no network).
   Pure functions take a state and return a new state, which
   makes the rules easy to test and reason about.

   Game rules (Bus Boarding Challenge):
   - 10 characters wait with 10 empty seats
   - each correct answer boards the NEXT waiting character
     into the first available seat
   - a wrong question (3 failed attempts) boards nobody —
     a new question is presented instead
   - the bus departs ONLY when all 10 characters boarded
   ============================================================ */
import { BUS_CAPACITY } from './types'
import type { BusGameState, SeatRequest } from './types'

/* all characters of the prototype (ids match mockData.waitingCharacters) */
export const CHARACTER_IDS = [
  'mai', 'leo', 'zara', 'sam', 'adli',
  'nina', 'omar', 'priya', 'qistina', 'ravi',
]

/* ---------- create a fresh session state ---------- */
export function createSession(
  sessionId: number,
  subject: string,
  difficulty: string,
  preferences: Record<string, string>,
): BusGameState {
  return {
    sessionId,
    subject,
    difficulty,
    preferences,
    request: null,
    seats: Array(BUS_CAPACITY).fill(null),
    waiting: [...CHARACTER_IDS],
    lastBoardedId: null,
    guessStats: { boarded: 0, leftBehind: 0 },
  }
}

/* ---------- the next waiting rider steps forward ---------- */
export function beginRequest(state: BusGameState): BusGameState {
  if (state.request !== null) return state // guard: a question is active
  if (state.waiting.length === 0) return state // guard: everyone boarded

  const characterId = state.waiting[0]
  const request: SeatRequest = {
    characterId,
    preferredSeat: state.preferences[characterId],
  }
  return { ...state, request }
}

/* ---------- resolve the current question outcome ---------- */
/* quizCorrect = answered correctly; boards ONE character.
   Wrong questions board nobody — a new question is presented
   and the same rider stays at the front of the queue. */
export function resolveRequest(state: BusGameState, quizCorrect: boolean): BusGameState {
  if (state.request === null) return state // guard

  const { characterId } = state.request

  if (quizCorrect) {
    // board this character into the FIRST available seat
    const seatIndex = state.seats.indexOf(null)
    if (seatIndex === -1) return state // guard: bus full (should not happen)

    const seats = [...state.seats]
    seats[seatIndex] = characterId
    const waiting = state.waiting.filter((id) => id !== characterId)

    return {
      ...state,
      seats,
      waiting,
      request: null,
      lastBoardedId: characterId,
      guessStats: { ...state.guessStats, boarded: state.guessStats.boarded + 1 },
    }
  }

  // wrong question: nobody boards, boarding count unchanged
  return {
    ...state,
    request: null,
    lastBoardedId: null,
  }
}

/* ---------- is the session complete? all 10 boarded ---------- */
export function isComplete(state: BusGameState): boolean {
  return state.waiting.length === 0
}

/* ---------- has the game ended? (only when everyone boarded) ---------- */
export function isGameOver(state: BusGameState): boolean {
  return state.waiting.length === 0
}
