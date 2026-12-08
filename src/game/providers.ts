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
import { apiUrl } from '../lib/apiBase'

/* ---------- hint guarantee ----------
   Every question handed to the quiz engine must have exactly 3
   non-empty hints (the UI reveals one per wrong attempt). AI or
   bank data that fails this is repaired here, centrally, so no
   provider can leak undefined/null/empty hints to the player.

   The scaffolds are PROGRESSIVE — mirror the AI hint contract:
   hint 1 nudges thinking, hint 2 narrows, hint 3 pushes toward
   deciding without stating the answer. */
function withGuaranteedHints(q: Question): Question {
  const hints = (Array.isArray(q.hints) ? q.hints : [])
    .map((h) => (typeof h === 'string' ? h.trim() : ''))
    .filter((h) => h.length > 0)
    .slice(0, 3)

  while (hints.length < 3) {
    hints.push(
      [
        /* hint 1: start from the question itself */
        `Start with the question itself: "${q.question}". Which options can you rule out right away?`,
        /* hint 2: narrow using the options' wording */
        `Look closely at the remaining options — spot the differences in their wording; only one matches every condition the question sets.`,
        /* hint 3: strongest scaffold, still answer-agnostic */
        `Re-read each surviving option against the question one clause at a time; the option that fails even one detail is not the answer.`,
      ][hints.length],
    )
  }
  return { ...q, hints: hints.slice(0, 3) }
}

export class GeminiQuestionProvider implements QuestionProvider {
  readonly source = 'gemini'

  /* question TEXTS already shown this session — the backend's
     "do not repeat" prompt expects texts, not ids */
  private recentTexts: string[] = []

  async getQuestion(params: {
    subject: string
    difficulty: string
    excludeIds: string[]
  }): Promise<Question> {
    try {
      const fetched = await fetch(apiUrl('/api/generate-question'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: params.subject,
          difficulty: params.difficulty,
          previousQuestions: this.recentTexts,
        }),
      })
      /* only trust 200 responses; anything else (405/502/503/empty body) falls back */
      if (fetched.ok) {
        const json = (await fetched.json()) as Record<string, unknown>
        if (json && json.question && json.options && json.correctAnswer) {
          const text = json.question as string
          this.recentTexts.push(text)
          if (this.recentTexts.length > 12) this.recentTexts.shift()
          return withGuaranteedHints({
            id: json.id as string,
            subject: json.subject as string,
            difficulty: json.difficulty as 'easy' | 'medium' | 'hard',
            question: text,
            options: json.options as string[],
            correctAnswer: json.correctAnswer as string,
            hints: (json.hints as string[]) ?? [],
            explanation: json.explanation as string,
          })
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
    let json: Record<string, unknown>
    try {
      res = await fetch(apiUrl(`/api/question?${qs.toString()}`))
      // the backend may be down and return an HTML error page — treat
      // any non-JSON body the same as "server down" → local bank
      json = (await res.json()) as Record<string, unknown>
    } catch {
      return new MockQuestionProvider().getQuestion(params) // server down → local bank
    }
    if (!res.ok) {
      throw new Error((json.error as string) ?? 'Could not load a question.')
    }

    return withGuaranteedHints({
      id: json.id as string,
      subject: json.subject as string,
      difficulty: json.difficulty as 'easy' | 'medium' | 'hard',
      question: json.question as string,
      options: json.options as string[],
      correctAnswer: json.correctAnswer as string,
      hints: (json.hints as string[]) ?? [],
      explanation: json.explanation as string,
    })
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
