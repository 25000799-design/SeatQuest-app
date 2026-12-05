/* ============================================================
   MockQuestionProvider — serves questions from the local bank.
   NO network calls, NO OpenAI, NO Gemini. Pure local data.

   It implements the QuestionProvider interface, so when the
   Gemini integration arrives it can be replaced with a
   GeminiQuestionProvider without touching the quiz engine or
   the bus game — just swap the provider instance in
   StudyGame.tsx (see ACTIVE_PROVIDER below).
   ============================================================ */
import { mockQuestions } from './mockQuestions'
import type { Question, QuestionProvider } from './types'

/* the pool of possible seat preferences (mock data for this phase) */
export const MOCK_PREFERENCES = [
  'window seat 🪟',
  'front seat 🎯',
  'back seat 🛋️',
  'seat near the door 🚪',
  'middle seat ⭐',
  'seat next to the driver 🚌',
  'top deck seat 🌤️',
  'seat by the air-cond ❄️',
  'corner seat 🌿',
  'seat near the luggage rack 🧳',
] as const

export class MockQuestionProvider implements QuestionProvider {
  readonly source = 'mock'

  async getQuestion(params: {
    subject: string
    difficulty: string
    excludeIds: string[]
  }): Promise<Question> {
    // simulate a short "thinking" pause so the loading state is visible
    await new Promise((resolve) => setTimeout(resolve, 600))

    const pool = mockQuestions.filter(
      (q) =>
        q.subject === params.subject &&
        q.difficulty === params.difficulty &&
        !params.excludeIds.includes(q.id),
    )

    // if every question for this subject+difficulty was used, reuse them all
    const source = pool.length > 0 ? pool : mockQuestions.filter(
      (q) => q.subject === params.subject && q.difficulty === params.difficulty,
    )

    if (source.length === 0) {
      throw new Error(
        `No questions available for "${params.subject}" at "${params.difficulty}". Try another subject or difficulty.`,
      )
    }

    const random = Math.floor(Math.random() * source.length)
    return source[random]
  }
}
