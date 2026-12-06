/* ============================================================
   Mock data — all the FAKE sample content for SeatQuest.
   Nothing here is real yet: no database, no AI, no accounts.
   The Java backend's AI factory generates fresh questions at runtime.
   ============================================================ */

export interface Subject {
  id: string
  name: string
  color: 'pink' | 'coral' | 'blue' | 'green' | 'yellow'
  emoji: string
  description: string
}

export interface Question {
  question: string
  answers: string[]
  correctIndex: number
}

export interface Session {
  subject: string
  emoji: string
  date: string
  score: number
  total: number
}

/* --- Subjects shown on the Dashboard cards (SPM syllabus) --- */
export const subjects: Subject[] = [
  {
    id: 'biology',
    name: 'Biology',
    color: 'green',
    emoji: '🧬',
    description: 'Cells, systems and how living things work.',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    color: 'pink',
    emoji: '⚗️',
    description: 'Elements, reactions and the periodic table.',
  },
  {
    id: 'physics',
    name: 'Physics',
    color: 'blue',
    emoji: '🧲',
    description: 'Forces, energy and how the universe behaves.',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    color: 'yellow',
    emoji: '📐',
    description: 'Numbers, algebra and problem-solving skills.',
  },
  {
    id: 'history',
    name: 'History',
    color: 'coral',
    emoji: '📜',
    description: 'Malaysia\u2019s journey through time and its heroes.',
  },
]

/* --- Difficulty levels for the Dashboard --- */
export const difficulties = [
  { id: 'easy', label: 'Easy', emoji: '🌱', description: 'Gentle warm-up questions' },
  { id: 'medium', label: 'Medium', emoji: '🔥', description: 'A satisfying challenge' },
  { id: 'hard', label: 'Hard', emoji: '⚡', description: 'Brain-bending boss level' },
] as const

export type DifficultyId = (typeof difficulties)[number]['id']

/* --- Sample SPM-style quiz for the Study Game page ---
   One question per subject: Bio, Chemistry, Physics, Maths, History. */
export const sampleQuiz: Question[] = [
  {
    question: 'Which organelle is known as the "powerhouse of the cell"?',
    answers: ['Ribosome', 'Mitochondrion', 'Nucleus', 'Chloroplast'],
    correctIndex: 1,
  },
  {
    question: 'What is the chemical symbol for potassium?',
    answers: ['P', 'Po', 'K', 'Pt'],
    correctIndex: 2,
  },
  {
    question: 'What is the SI unit of force?',
    answers: ['Joule', 'Watt', 'Newton', 'Pascal'],
    correctIndex: 2,
  },
  {
    question: 'Solve: 3x + 6 = 21. What is the value of x?',
    answers: ['3', '5', '7', '9'],
    correctIndex: 1,
  },
  {
    question: 'Who led the struggle for Malaya\u2019s independence and became its first Prime Minister?',
    answers: ['Tunku Abdul Rahman', 'Datuk Onn Jaafar', 'Tun Abdul Razak', 'Dato\u2019 Sri Najib'],
    correctIndex: 0,
  },
]

/* --- Sample completed sessions for the Progress page --- */
export const sampleSessions: Session[] = [
  { subject: 'Biology', emoji: '🧬', date: 'Nov 28', score: 8, total: 10 },
  { subject: 'Chemistry', emoji: '⚗️', date: 'Nov 30', score: 7, total: 10 },
  { subject: 'Physics', emoji: '🧲', date: 'Dec 1', score: 9, total: 10 },
  { subject: 'History', emoji: '📜', date: 'Dec 2', score: 6, total: 10 },
  { subject: 'Biology', emoji: '🧬', date: 'Dec 3', score: 10, total: 10 },
]

/* --- The friendly character riders waiting for the bus --- */
export const waitingCharacters = [
  { id: 'mai', name: 'Pixie', color: '#ff7fa8', emoji: '😊' },
  { id: 'leo', name: 'Bumble', color: '#4cc5e0', emoji: '😄' },
  { id: 'zara', name: 'Twinkle', color: '#ffcf5c', emoji: '🤓' },
  { id: 'sam', name: 'Waffles', color: '#6cbf6a', emoji: '😎' },
  { id: 'adli', name: 'Doodle', color: '#ff6f61', emoji: '🧐' },
  { id: 'nina', name: 'Marshmallow', color: '#b28dff', emoji: '😃' },
  { id: 'omar', name: 'Pip', color: '#5cc9a7', emoji: '😀' },
  { id: 'priya', name: 'Giggles', color: '#ffa94d', emoji: '🤩' },
  { id: 'qistina', name: 'Snowdrop', color: '#74c0fc', emoji: '😌' },
  { id: 'ravi', name: 'Sunny', color: '#f78fb3', emoji: '😇' },
]

/* --- Fake logged-in user for the welcome message --- */
export const mockUser = {
  name: 'Explorer',
  streak: 5,
  xp: 1240,
  level: 'Seat Saver',
}
