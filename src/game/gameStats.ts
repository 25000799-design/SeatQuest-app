/* ============================================================
   gameStats — daily per-subject progress tracking.

   Records every COMPLETED game (10/10 boarded) in localStorage,
   keyed by date, so the Progress page can show today's results.
   Replaying a subject adds a record — previous ones are kept.

   Each record is ALSO mirrored to the Java backend
   (POST /api/records → data/records.txt), so progress survives
   even when the browser storage is cleared. Mirroring is
   fire-and-forget: it never blocks or breaks the game.
   ============================================================ */

import { apiUrl } from '../lib/apiBase'

let currentStudentId: string | null = null
export function setStudentId(id: string | null) {
  currentStudentId = id
}

function mirrorToServer(record: GameRecord) {
  if (!currentStudentId) return
  fetch(apiUrl('/api/records'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentId: currentStudentId,
      date: record.date,
      subject: record.subject,
      subjectName: record.subjectName,
      scorePercent: record.scorePercent,
      boarded: record.boarded,
      questionsAnswered: record.questionsAnswered,
      correctAnswers: record.correctAnswers,
    }),
  }).catch(() => {
    // server unreachable — localStorage copy still has the data
  })
}

export interface GameRecord {
  date: string        // 'YYYY-MM-DD' (local)
  subject: string     // subject id, e.g. 'mathematics'
  subjectName: string
  scorePercent: number   // correct answers / questions answered
  boarded: number
  questionsAnswered: number
  correctAnswers: number
  /** present only on the in-flight session's live partial record */
  id?: string
}

const STORAGE_KEY = 'seatquest-game-stats'

function today(): string {
  const d = new Date()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function loadRecords(): GameRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveRecords(records: GameRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // storage unavailable — progress just won't persist
  }
}

/** record a completed game (called once when the 10th passenger boards) */
export function recordGame(record: Omit<GameRecord, 'date'>) {
  const full: GameRecord = { ...record, date: today() }
  const records = loadRecords()
  records.push(full)
  saveRecords(records)
  mirrorToServer(full)
  return full
}

/** a stable id for the CURRENT session's partial record (one per visit to
    the study page — reused so live updates replace, not duplicate) */
const PARTIAL_KEY = 'seatquest-partial-id'
export function currentPartialId(): string {
  let id = sessionStorage.getItem(PARTIAL_KEY)
  if (!id) {
    id = `partial-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    sessionStorage.setItem(PARTIAL_KEY, id)
  }
  return id
}
export function clearPartialId() {
  sessionStorage.removeItem(PARTIAL_KEY)
}

/** UPSERT the in-flight session's partial progress — called after every
    answered question. Keeps ONE live record for the current session in
    localStorage, so progress survives refreshes/navigating away. */
export function recordPartialProgress(record: Omit<GameRecord, 'date'>) {
  const id = currentPartialId()
  const full: GameRecord = { ...record, date: today() }
  const records = loadRecords()
  const idx = records.findIndex((r) => (r as GameRecord & { id?: string }).id === id)
  if (idx >= 0) records[idx] = { ...full, id } as GameRecord & { id: string }
  else records.push({ ...full, id } as GameRecord & { id: string })
  saveRecords(records)
  mirrorToServer(full)
  return full
}

/** promote the partial record to a normal completed record */
export function promotePartialToGame(record: Omit<GameRecord, 'date'>) {
  const id = currentPartialId()
  const records = loadRecords()
  const filtered = records.filter((r) => (r as GameRecord & { id?: string }).id !== id)
  saveRecords(filtered)
  clearPartialId()
  return recordGame(record)
}

export interface SubjectDayStats {
  subject: string
  subjectName: string
  timesPlayed: number
  latestPercent: number
  averagePercent: number   // overall performance today
  questionsAnswered: number // total questions answered today for this subject
}

export interface DailySummary {
  totalGames: number
  subjectsAttempted: number
  overallPercent: number
  perSubject: SubjectDayStats[]
}

/** aggregate today's records per subject */
export function getDailySummary(): DailySummary {
  const t = today()
  const todays = loadRecords().filter((r) => r.date === t)

  const bySubject = new Map<string, GameRecord[]>()
  for (const r of todays) {
    const list = bySubject.get(r.subject) ?? []
    list.push(r)
    bySubject.set(r.subject, list)
  }

  const perSubject: SubjectDayStats[] = [...bySubject.entries()].map(([subject, list]) => ({
    subject,
    subjectName: list[0].subjectName,
    timesPlayed: list.length,
    latestPercent: list[list.length - 1].scorePercent,
    averagePercent: Math.round(
      list.reduce((sum, r) => sum + r.scorePercent, 0) / list.length,
    ),
    questionsAnswered: list.reduce((sum, r) => sum + r.questionsAnswered, 0),
  }))

  // most-played first, then by average
  perSubject.sort((a, b) => b.timesPlayed - a.timesPlayed || b.averagePercent - a.averagePercent)

  const overall = todays.length
    ? Math.round(todays.reduce((sum, r) => sum + r.scorePercent, 0) / todays.length)
    : 0

  return {
    totalGames: todays.length,
    subjectsAttempted: bySubject.size,
    overallPercent: overall,
    perSubject,
  }
}
