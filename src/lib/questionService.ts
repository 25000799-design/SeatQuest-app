/* ============================================================
   questionService — the frontend's single doorway to the
   /api/generate-question serverless function.

   It attaches the logged-in user's Supabase access token so the
   server can verify who is asking. The OpenAI key never appears
   here — it lives only on the server.
   ============================================================ */
import { supabase } from './supabaseClient'

export interface QuizQuestion {
  subject: string
  difficulty: string
  question: string
  options: string[]
  correctAnswer: string
  hints: string[]
  explanation: string
}

/**
 * Ask the server for ONE new question.
 * @param subject        'biology' | 'chemistry' | 'physics' | 'mathematics' | 'history'
 * @param difficulty     'easy' | 'medium' | 'hard'
 * @param previousQuestions  questions already asked this session (avoids repeats)
 * @throws Error with a friendly message on failure
 */
export async function generateQuestion(
  subject: string,
  difficulty: string,
  previousQuestions: string[] = [],
): Promise<QuizQuestion> {
  // grab the current session's access token (null if not logged in)
  const { data: sessionData } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token

  if (!token) {
    throw new Error('Please log in before starting a study session.')
  }

  const response = await fetch('/api/generate-question', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ subject, difficulty, previousQuestions }),
  })

  // the server returns { error: "message" } on failures
  if (!response.ok) {
    let message = 'Something went wrong while generating the question.'
    try {
      const data = (await response.json()) as { error?: string }
      if (data.error) message = data.error
    } catch {
      // response had no JSON body — keep the default message
    }
    throw new Error(message)
  }

  return (await response.json()) as QuizQuestion
}
