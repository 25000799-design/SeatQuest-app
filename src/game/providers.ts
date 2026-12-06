/* ============================================================
   Providers — pluggable question sources.

   JavaQuestionProvider talks to the JAVA backend (server/,
   GET /api/question → data/questions.txt). If the server is
   unreachable it transparently falls back to the local mock
   bank, so the game always works.
   ============================================================ */
import { mockQuestions } from './mockQuestions'
import type { Question, QuestionProvider } from './types'

export class JavaQuestionProvider implements QuestionProvider {
  readonly source = 'java'

  async getQuestion(params: {
    subject: string
    difficulty: string
    excludeIds: string[]
  }): Promise<Question> {
    const qs = new URLSearchParams({
      subject: params.subject,
      difficulty: params.difficulty,
    })
    if (params.excludeIds.length > 0) {
      qs.set('exclude', params.excludeIds.join(','))
    }

    let res: Response
    try {
      res = await fetch(`/api/question?${qs.toString()}`)
    } catch {
      return new MockQuestionProvider().getQuestion(params) // server down → local bank
    }

    const json = (await res.json()) as Record<string, unknown>
    if (!res.ok) {
      throw new Error((json.error as string) ?? 'Could not load a question.')
    }

    return {
      id: json.id as string,
      subject: json.subject as string,
      difficulty: json.difficulty as 'easy' | 'medium' | 'hard',
      question: json.question as string,
      options: json.options as string[],
      correctAnswer: json.correctAnswer as string,
      hints: (json.hints as string[]) ?? [],
      explanation: json.explanation as string,
    }
  }
}

/* ============================================================
   MockQuestionProvider — serves questions from the local bank.
   NO network calls. Kept as the offline fallback.
   ============================================================ */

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
