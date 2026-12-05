/* ============================================================
   Bus game logic — PURE functions only (no React, no network).
   Pure functions take a state and return a new state, which
   makes the rules easy to test and reason about.

   Game rules:
   - each waiting rider asks for ONE preferred seat
   - answer their question correctly (within 3 attempts,
     with hints) → they board into their preferred seat
   - fail all 3 attempts → they are left behind
   - the bus takes off only when every rider boarded
   ============================================================ */
import { BUS_CAPACITY } from './types'
import type { BusGameState, SeatRequest, GuessFeedback } from './types'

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
    leftBehind: [],
    feedback: null,
    guessStats: { boarded: 0, leftBehind: 0 },
  }
}

/* ---------- a rider steps forward and asks for their seat ---------- */
export function beginRequest(state: BusGameState): BusGameState {
  if (state.request !== null || state.feedback !== null) return state // guard
  if (state.waiting.length === 0) return state // guard: everyone served

  const characterId = state.waiting[0]
  const request: SeatRequest = {
    characterId,
    preferredSeat: state.preferences[characterId],
  }
  return { ...state, request }
}

/* ---------- resolve the rider's question outcome ---------- */
/* quizCorrect = answered correctly within the 3 attempts */
export function resolveRequest(state: BusGameState, quizCorrect: boolean): BusGameState {
  if (state.request === null) return state // guard

  const { characterId, preferredSeat } = state.request
  const characterName = characterId // display name resolved in the UI layer
  let feedback: GuessFeedback

  if (quizCorrect) {
    // seat the character in the FIRST empty seat (their preferred spot)
    const seatIndex = state.seats.indexOf(null)
    if (seatIndex === -1) return state // guard: bus full (should not happen)

    const seats = [...state.seats]
    seats[seatIndex] = characterId
    const waiting = state.waiting.filter((id) => id !== characterId)

    feedback = { characterId, characterName, preferredSeat, boarded: true }

    return {
      ...state,
      seats,
      waiting,
      request: null,
      feedback,
      guessStats: { ...state.guessStats, boarded: state.guessStats.boarded + 1 },
    }
  }

  // failed all 3 attempts: rider stays at the stop, bus loses its chance
  const waiting = state.waiting.filter((id) => id !== characterId)
  const leftBehind = [...state.leftBehind, characterId]

  feedback = { characterId, characterName, preferredSeat, boarded: false }

  return {
    ...state,
    waiting,
    leftBehind,
    request: null,
    feedback,
    guessStats: { ...state.guessStats, leftBehind: state.guessStats.leftBehind + 1 },
  }
}

/* ---------- dismiss the boarding result ---------- */
export function dismissFeedback(state: BusGameState): BusGameState {
  return { ...state, feedback: null }
}

/* ---------- is the game won? every rider boarded ---------- */
export function isComplete(state: BusGameState): boolean {
  return state.waiting.length === 0 && state.leftBehind.length === 0
}

/* ---------- has the game ended (win OR lose)? ---------- */
export function isGameOver(state: BusGameState): boolean {
  return state.waiting.length === 0
}
