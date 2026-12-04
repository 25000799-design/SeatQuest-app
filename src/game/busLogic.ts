/* ============================================================
   Bus game logic — PURE functions only (no React, no network).
   Pure functions take a state and return a new state, which
   makes the rules easy to test and reason about.

   Invariants enforced here:
   - a seat holds at most one character
   - a character occupies at most one seat
   - a boarding opportunity is consumed exactly once
   - completion requires ALL seats filled
   ============================================================ */
import { BUS_CAPACITY } from './types'
import type { BusGameState } from './types'

/* all characters of the prototype (ids match mockData.waitingCharacters) */
export const CHARACTER_IDS = ['mai', 'leo', 'zara', 'sam', 'adli']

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
    seats: Array(BUS_CAPACITY).fill(null),
    waiting: [...CHARACTER_IDS],
    opportunity: 'none',
    active: null,
    feedback: null,
    feedbackPending: false,
    guessStats: { successful: 0, unsuccessful: 0 },
  }
}

/* ---------- build the two-option preference guess ---------- */
export function buildBoardingChoice(
  state: BusGameState,
  rng: () => number = Math.random,
): BusGameState {
  if (state.opportunity !== 'active') return state // guard: no free guesses
  if (state.active !== null) return state // guard: guess already in progress
  if (state.waiting.length === 0) return state // guard: everyone boarded

  // pick the next waiting character (front of the queue)
  const characterId = state.waiting[0]
  const correct = state.preferences[characterId]
  // build an incorrect option different from the correct one
  const allPreferences = Object.values(state.preferences)
  let incorrect = allPreferences[Math.floor(rng() * allPreferences.length)]
  let guard = 0
  while (incorrect === correct && guard < 20) {
    incorrect = allPreferences[Math.floor(rng() * allPreferences.length)]
    guard++
  }

  // shuffle the two options
  const choices: [string, string] =
    rng() < 0.5 ? [correct, incorrect] : [incorrect, correct]

  return {
    ...state,
    active: { characterId, choices },
    feedback: null,
  }
}

/* ---------- resolve a preference guess ---------- */
export function resolveGuess(
  state: BusGameState,
  chosen: string,
): BusGameState {
  if (state.opportunity !== 'active' || state.active === null) return state // guard
  if (state.feedbackPending) return state // guard: cannot guess again immediately

  const { characterId } = state.active
  const correctPreference = state.preferences[characterId]
  const wasCorrect = chosen === correctPreference

  if (wasCorrect) {
    // seat the character in the FIRST empty seat
    const seatIndex = state.seats.indexOf(null)
    if (seatIndex === -1) return state // guard: bus full (should not happen)

    const seats = [...state.seats]
    seats[seatIndex] = characterId
    const waiting = state.waiting.filter((id) => id !== characterId)

    return {
      ...state,
      seats,
      waiting,
      opportunity: 'none', // consumed
      active: null,
      feedback: {
        characterId,
        characterName: characterId,
        chosen,
        correctPreference,
        wasCorrect: true,
      },
      feedbackPending: true,
      guessStats: { ...state.guessStats, successful: state.guessStats.successful + 1 },
    }
  }

  // wrong guess: character stays waiting, opportunity consumed
  return {
    ...state,
    opportunity: 'none', // consumed
    active: null,
    feedback: {
      characterId,
      characterName: characterId,
      chosen,
      correctPreference,
      wasCorrect: false,
    },
    feedbackPending: true,
    guessStats: { ...state.guessStats, unsuccessful: state.guessStats.unsuccessful + 1 },
  }
}

/* ---------- dismiss the guess feedback ---------- */
export function dismissFeedback(state: BusGameState): BusGameState {
  return { ...state, feedbackPending: false }
}

/* ---------- award a boarding opportunity (quiz was answered correctly) ---------- */
export function awardOpportunity(state: BusGameState): BusGameState {
  // guard: only when no opportunity is pending and not mid-guess
  if (state.opportunity !== 'none' || state.active !== null) return state
  return { ...state, opportunity: 'active' }
}

/* ---------- is the session complete? ---------- */
export function isComplete(state: BusGameState): boolean {
  return state.seats.every((seat) => seat !== null)
}
