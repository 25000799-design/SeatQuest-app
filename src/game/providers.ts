/* ============================================================
   Providers — pluggable question sources.

   GeminiQuestionProvider asks the Java backend to generate a
   question with Google Gemini (server holds the key). If the
   AI endpoint is unavailable or rejects the output, it falls
   back to JavaQuestionProvider (the bank), which itself falls
   back to the local mock bank — the game always works.
   ============================================================ */
import { mockQuestions } from './mockQuestions'
import type { Question, QuestionProvider } from './types'

export class GeminiQuestionProvider implements QuestionProvider {
  readonly source = 'gemini'

  async getQuestion(params: {
    subject: string
    difficulty: string
    excludeIds: string[]
  }): Promise<Question> {
    try {
      const fetched = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: params.subject,
          difficulty: params.difficulty,
          previousQuestions: params.excludeIds,
        }),
      })
      /* only trust 200 responses; anything else (405/502/503/empty body) falls back */
      if (fetched.ok) {
        const json = (await fetched.json()) as Record<string, unknown>
        if (json && json.question && json.options && json.correctAnswer) {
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
    } catch {
      // network error or bad JSON → fall through to the deterministic bank
    }

    /* AI unavailable/rejected → deterministic bank (which has its own mock fallback) */
    return new JavaQuestionProvider().getQuestion(params)
  }
}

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
