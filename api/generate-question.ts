/* ============================================================
   Vercel serverless function: POST /api/generate-question
   ------------------------------------------------------------
   Generates ONE SPM-style multiple-choice question with OpenAI.

   Security rules enforced here:
   - OPENAI_API_KEY / OPENAI_MODEL come from server-side env vars
     (never VITE_, never sent to the browser).
   - The caller must be a logged-in Supabase user: we verify their
     access token with Supabase's getUser() before generating.
   - Subject and difficulty are validated against allow-lists.
   ============================================================ */
import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

/* ---------- allowed values (single source of truth) ---------- */
const ALLOWED_SUBJECTS = ['biology', 'chemistry', 'physics', 'mathematics', 'history'] as const
const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'] as const
const DEFAULT_MODEL = 'gpt-4.1-mini'

type Subject = (typeof ALLOWED_SUBJECTS)[number]
type Difficulty = (typeof ALLOWED_DIFFICULTIES)[number]

/* ---------- the shape of a generated question ---------- */
interface GeneratedQuestion {
  subject: string
  difficulty: string
  question: string
  options: string[]
  correctAnswer: string
  hints: string[]
  explanation: string
}

interface RequestBody {
  subject?: string
  difficulty?: string
  previousQuestions?: string[]
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonError(status: number, message: string, extra: Record<string, unknown> = {}) {
  return new Response(JSON.stringify({ error: message, ...extra }), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  })
}

/* difficulty descriptions steer how hard the question is */
const DIFFICULTY_GUIDE: Record<Difficulty, string> = {
  easy: 'basic recall and simple concepts a beginner would know',
  medium: 'application and understanding — a satisfying mid-level challenge',
  hard: 'analysis and tricky reasoning — SPM top-scorer level, but fair',
}

const SUBJECT_GUIDE: Record<Subject, string> = {
  biology: 'SPM Biology (Form 4/5 Malaysian syllabus)',
  chemistry: 'SPM Chemistry (Form 4/5 Malaysian syllabus)',
  physics: 'SPM Physics (Form 4/5 Malaysian syllabus)',
  mathematics: 'SPM Mathematics (Form 4/5 Malaysian syllabus)',
  history: 'SPM Sejarah (Form 4/5 Malaysian syllabus)',
}

export default async function handler(request: Request): Promise<Response> {
  /* ---------- CORS preflight ---------- */
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  if (request.method !== 'POST') {
    return jsonError(405, 'Only POST requests are allowed.')
  }

  /* ---------- 1. verify the caller is a logged-in Supabase user ---------- */
  const authHeader = request.headers.get('Authorization') ?? ''
  const accessToken = authHeader.replace(/^Bearer\s+/i, '').trim()

  if (!accessToken) {
    return jsonError(401, 'Please log in before generating questions.')
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase env vars on the server.')
    return jsonError(500, 'The server is missing its Supabase configuration.')
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey)
  const { data: userData, error: userError } = await supabase.auth.getUser(accessToken)

  if (userError || !userData?.user) {
    return jsonError(401, 'Your login session is invalid or expired. Please log in again.')
  }

  /* ---------- 2. validate the request body ---------- */
  let body: RequestBody
  try {
    body = (await request.json()) as RequestBody
  } catch {
    return jsonError(400, 'Invalid request body — expected JSON.')
  }

  const subject = body.subject as Subject | undefined
  const difficulty = body.difficulty as Difficulty | undefined

  if (!subject || !ALLOWED_SUBJECTS.includes(subject)) {
    return jsonError(400, `Invalid subject. Choose one of: ${ALLOWED_SUBJECTS.join(', ')}.`)
  }
  if (!difficulty || !ALLOWED_DIFFICULTIES.includes(difficulty)) {
    return jsonError(400, `Invalid difficulty. Choose one of: ${ALLOWED_DIFFICULTIES.join(', ')}.`)
  }

  // optional list of questions already asked this session (max 12 to keep the prompt small)
  const previousQuestions = Array.isArray(body.previousQuestions)
    ? body.previousQuestions
        .filter((q): q is string => typeof q === 'string' && q.length > 0)
        .slice(0, 12)
    : []

  /* ---------- 3. check the OpenAI key ---------- */
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    console.error('Missing OPENAI_API_KEY on the server.')
    return jsonError(500, 'The server is missing its OpenAI API key. Ask the site owner to configure it.')
  }

  const model = process.env.OPENAI_MODEL || DEFAULT_MODEL
  const openai = new OpenAI({ apiKey })

  /* ---------- 4. ask OpenAI for ONE question (with hints + explanation) ---------- */
  let raw: GeneratedQuestion | null = null

  try {
    const completion = await openai.responses.create({
      model,
      instructions: [
        'You write multiple-choice questions for SeatQuest, a study game for Malaysian students preparing for SPM exams.',
        `Write ONE question for the subject "${SUBJECT_GUIDE[subject]}".`,
        `The difficulty is "${difficulty}": ${DIFFICULTY_GUIDE[difficulty]}.`,
        'The question, options and explanation must match that difficulty.',
        previousQuestions.length > 0
          ? `Do NOT repeat any of these previously asked questions: ${JSON.stringify(previousQuestions)}.`
          : '',
        'Hints must gradually guide the student: hint 1 subtle, hint 2 more direction, hint 3 specific but never states the answer directly.',
        'The explanation must clearly teach why the correct answer is correct (and why the others are wrong if useful).',
        'Write in clear, friendly English suitable for a 16-17 year old student.',
        'Keep every question, option, hint and explanation easy to comprehend: short sentences, everyday words, and one idea per sentence.',
        'Avoid complicated symbols and notation. Do NOT use arrows (->), math symbols like ∴ ≈ ≤ ≥ ∆ ∑ √, or nested formulas. Spell things out in words instead, e.g. write "decreases by half", "approximately", "less than or equal to".',
        'Only use simple symbols a student sees in normal sentences: basic numbers, % for percentages, degrees Celsius, and cm/kg/s style units. If a chemical or physics formula is needed, write it simply on one line (e.g. H2O, E = m x c squared) or describe it in words.',
        'Each option must be a short, self-contained phrase or sentence that is easy to read at a glance.',
      ]
        .filter(Boolean)
        .join(' '),
      input: `Generate one ${difficulty} ${subject} question now.`,
      // Structured Outputs: OpenAI is forced to reply in exactly this JSON shape
      text: {
        format: {
          type: 'json_schema',
          name: 'generated_question',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              options: { type: 'array', items: { type: 'string' }, minItems: 4, maxItems: 4 },
              correctAnswer: { type: 'string' },
              hints: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
              explanation: { type: 'string' },
            },
            required: ['question', 'options', 'correctAnswer', 'hints', 'explanation'],
            additionalProperties: false,
          },
        },
      },
    })

    const text = completion.output_text
    raw = JSON.parse(text) as GeneratedQuestion
  } catch (error) {
    console.error('OpenAI request failed:', error)
    return jsonError(502, 'The question generator is unavailable right now. Please try again.')
  }

  /* ---------- 5. validate the generated question before returning it ---------- */
  const problems: string[] = []

  if (!raw || typeof raw.question !== 'string' || raw.question.trim().length < 5) {
    problems.push('question text missing or too short')
  }
  if (!Array.isArray(raw.options) || raw.options.length !== 4) {
    problems.push('must have exactly 4 options')
  } else if (new Set(raw.options.map((o) => o.trim().toLowerCase())).size !== 4) {
    problems.push('options contain duplicates')
  }
  if (typeof raw.correctAnswer !== 'string' || !raw.options?.includes(raw.correctAnswer)) {
    problems.push('correctAnswer does not exactly match one of the options')
  }
  if (!Array.isArray(raw.hints) || raw.hints.length !== 3 || raw.hints.some((h) => !h || !h.trim())) {
    problems.push('must have exactly 3 non-empty hints')
  }
  if (typeof raw.explanation !== 'string' || raw.explanation.trim().length < 10) {
    problems.push('explanation missing or too short')
  }

  if (problems.length > 0) {
    console.error('Generated question failed validation:', problems, JSON.stringify(raw))
    return jsonError(502, 'The generated question was incomplete. Please try again.')
  }

  /* ---------- 6. send the clean question to the frontend ---------- */
  const question: GeneratedQuestion = {
    subject,
    difficulty,
    question: raw.question.trim(),
    options: raw.options.map((o) => o.trim()),
    correctAnswer: raw.correctAnswer.trim(),
    hints: raw.hints.map((h) => h.trim()),
    explanation: raw.explanation.trim(),
  }

  return new Response(JSON.stringify(question), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  })
}
