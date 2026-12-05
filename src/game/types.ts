/* ============================================================
   Game types — the shared "contract" between the quiz engine,
   the bus game and the question provider.

   The key idea: the quiz engine only knows about the
   QuestionProvider INTERFACE, never where questions come from.
   This phase: MockQuestionProvider (local data, no API calls).
   Next phase: a Gemini provider can implement the same
   interface — nothing else needs to change.
   ============================================================ */

/* ---------- the shape of every quiz question ---------- */
export interface Question {
  id: string
  subject: string
  difficulty: 'easy' | 'medium' | 'hard'
  question: string
  options: string[]        // exactly 4
  correctAnswer: string    // matches one option exactly
  hints: string[]          // exactly 3, progressive
  explanation: string
}

/* ---------- the pluggable question source ---------- */
export interface QuestionProvider {
  /** short label shown in logs, e.g. 'mock' or 'gemini' */
  readonly source: string
  /** return ONE question for the subject + difficulty */
  getQuestion(params: {
    subject: string
    difficulty: string
    /** ids of questions already asked this session (avoid repeats) */
    excludeIds: string[]
  }): Promise<Question>
}

/* ---------- bus game state (persisted per session) ---------- */

/* what the current rider asks for when it is their turn */
export interface SeatRequest {
  characterId: string
  preferredSeat: string   // e.g. 'window seat'
}

export interface GuessFeedback {
  characterId: string
  characterName: string
  preferredSeat: string
  boarded: boolean        // true = boarded; false = left behind
}

export interface BusGameState {
  sessionId: number
  subject: string
  difficulty: string
  preferences: Record<string, string>   // characterId → preferred seat
  request: SeatRequest | null           // the rider currently asking (their question is active)
  seats: (string | null)[]              // seat index → characterId (null = empty)
  waiting: string[]                     // characterIds still outside
  leftBehind: string[]                  // characterIds that failed their question
  feedback: GuessFeedback | null        // boarding result waiting to be dismissed
  guessStats: { boarded: number; leftBehind: number }
}

export const BUS_CAPACITY = 10

/** questions per game (one per rider) */
export const QUESTIONS_PER_GAME = 10
