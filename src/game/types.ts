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
export interface BoardingChoice {
  characterId: string
  choices: [string, string] // [correct, incorrect] in shuffled order
}

export interface GuessFeedback {
  characterId: string
  characterName: string
  chosen: string
  correctPreference: string
  wasCorrect: boolean
}

export interface BusGameState {
  sessionId: number
  subject: string
  difficulty: string
  preferences: Record<string, string>   // characterId → preference
  seats: (string | null)[]              // seat index → characterId (null = empty)
  waiting: string[]                     // characterIds still outside
  opportunity: 'none' | 'active'        // earned-but-unused boarding opportunity
  active: BoardingChoice | null         // the guess currently on screen
  feedback: GuessFeedback | null        // result of the last guess
  feedbackPending: boolean              // feedback is waiting to be dismissed
  guessStats: { successful: number; unsuccessful: number }
}

export const BUS_CAPACITY = 5
