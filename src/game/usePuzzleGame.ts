/* ============================================================
   usePuzzleGame — the Bus Boarding Challenge state machine.

   Two-step turns:
   1. MCQ question (from the existing question bank, 3 attempts
      + hints). Correct within 3 attempts → the rider earns boarding.
   2. SEAT PICK — the empty seats on the bus become clickable and
      the player chooses the seat matching the rider's request
      (window seat, front, back, aisle...). Right seat → they
      board with an animation. Wrong seat → they stay waiting and
      the player may pick again (the MCQ was already passed).

   Queue rules: the 10 ORIGINAL passengers take all their turns
   first; wrong MCQs send the passenger away and a replacement
   joins the END of the queue. Bus departs at exactly 10/10.
   ============================================================ */
import { useCallback, useEffect, useRef, useState } from 'react'
import { BUS_SEATS, TARGET_PASSENGERS, seatById } from './seatMap'
import { seatMatchesRequest, generateRequest, buildRequestFromType } from './puzzleLogic'
import type { RequestType } from './puzzleLogic'
import type { SeatRequestPuzzle } from './puzzleLogic'
import { REPLACEMENT_NAMES } from './students'
import { apiUrl } from '../lib/apiBase'

export type PassengerPhase = 'waiting' | 'current' | 'boarding' | 'seated' | 'leaving'

export interface Passenger {
  id: string
  name: string
  color: string
  emoji: string
  isOriginal: boolean
  phase: PassengerPhase
  animatingSeat?: string
}

export interface PuzzleFeedback {
  stage: 'quiz' | 'seat'
  correct: boolean
  message: string
}

interface PuzzleState {
  passengers: Passenger[]
  bus: Record<string, string | null>   // seatId → passengerId
  request: SeatRequestPuzzle | null    // the rider's seat request (seat-pick phase)
  seatPickActive: boolean              // MCQ passed → choosing a seat
  quizFeedback: { correct: boolean; message: string } | null
  seatFeedback: { correct: boolean; message: string } | null
  boarded: number
  selection: string | null             // the currently highlighted seat
  departing: boolean
}

/** the 10 original characters */
const ORIGINALS: Omit<Passenger, 'isOriginal' | 'phase'>[] = [
  { id: 'mai', name: 'Mai', color: '#B5A5F5', emoji: '😊' },
  { id: 'leo', name: 'Leo', color: '#8DB9F5', emoji: '😄' },
  { id: 'zara', name: 'Zara', color: '#F29BB8', emoji: '🤓' },
  { id: 'sam', name: 'Sam', color: '#FFD16F', emoji: '😎' },
  { id: 'adli', name: 'Adli', color: '#91D5B5', emoji: '🧐' },
  { id: 'nina', name: 'Nina', color: '#FFA982', emoji: '😃' },
  { id: 'omar', name: 'Omar', color: '#8DB9F5', emoji: '😀' },
  { id: 'priya', name: 'Priya', color: '#F29BB8', emoji: '🤩' },
  { id: 'qistina', name: 'Qistina', color: '#91D5B5', emoji: '😌' },
  { id: 'ravi', name: 'Ravi', color: '#FFD16F', emoji: '😇' },
]

const REPLACEMENT_COLORS = [
  '#C9B6F7', '#9FC5F8', '#F4A9C0', '#FFD97D', '#A8DFC1', '#FFB49A',
  '#B9A5E8', '#8FC9E8', '#F5B8D0', '#E8C97D',
]

let replacementCounter = 0

function makeReplacement(): Passenger {
  const i = replacementCounter++
  return {
    id: `repl-${i}-${Date.now().toString(36)}`,
    name: REPLACEMENT_NAMES[i % REPLACEMENT_NAMES.length],
    color: REPLACEMENT_COLORS[i % REPLACEMENT_COLORS.length],
    emoji: ['🙂', '😆', '😀', '🥰', '😋', '🤗', '😜', '🤔'][i % 8],
    isOriginal: false,
    phase: 'waiting',
  }
}

function freshState(): PuzzleState {
  const bus: Record<string, string | null> = {}
  BUS_SEATS.forEach((s) => { bus[s.id] = null })
  return {
    passengers: ORIGINALS.map((o) => ({ ...o, isOriginal: true, phase: 'waiting' as PassengerPhase })),
    bus,
    request: null,
    seatPickActive: false,
    quizFeedback: null,
    seatFeedback: null,
    boarded: 0,
    selection: null,
    departing: false,
  }
}

/** originals first (queue order), then replacements in arrival order */
function nextEligible(passengers: Passenger[]): Passenger | null {
  const original = passengers.find((p) => p.isOriginal && p.phase === 'waiting')
  if (original) return original
  return passengers.find((p) => !p.isOriginal && p.phase === 'waiting') ?? null
}

function beginTurn(s: PuzzleState, aiPreferences: Record<string, string> | null): PuzzleState {
  const p = nextEligible(s.passengers)
  if (!p) return s
  const passengers = s.passengers.map((x) =>
    x.id === p.id ? { ...x, phase: 'current' as PassengerPhase } : x,
  )
  /* AI preference takes priority when this character has one AND a
     request can actually be built for the current bus state (buildRequest
     enforces both seat availability and the unlock ramp). If it returns
     null for ANY reason — missing, invalid, unsatisfiable, locked — the
     deterministic generator supplies a valid request instead, so the
     request is never null and the UI never shows "undefined". */
  const prefType = aiPreferences?.[p.id] as RequestType | undefined
  const prefRequest = prefType ? buildRequestFromType(prefType, s.bus, s.boarded) : null
  const request = prefRequest ?? generateRequest(s.bus, s.boarded)
  return {
    ...s,
    passengers,
    request,
    seatPickActive: false,
    quizFeedback: null,
    seatFeedback: null,
    selection: null,
  }
}

export function usePuzzleGame() {
  const [state, setState] = useState<PuzzleState>(freshState)
  const stateRef = useRef(state)
  stateRef.current = state

  /* ---------- AI session preferences (Gemini, via the Java backend) ----------
     Fetched once per session. Each entry maps a character id to a
     RequestType; when that character's turn comes, their OWN
     preference drives the seat request instead of a random one.
     Any failure leaves aiPreferences null → deterministic flow. */
  const [aiPreferences, setAiPreferences] = useState<Record<string, string> | null>(null)
  const aiRef = useRef(aiPreferences)
  aiRef.current = aiPreferences

  useEffect(() => {
    let cancelled = false
    fetch(apiUrl('/api/generate-preferences'), { method: 'POST' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { characterIds: string[]; preferences: string[] }) => {
        if (cancelled || !data?.characterIds || !data?.preferences) return
        const map: Record<string, string> = {}
        data.characterIds.forEach((id: string, i: number) => {
          map[id] = data.preferences[i]
        })
        setAiPreferences(map)
      })
      .catch(() => {
        // AI preferences unavailable → deterministic requests remain in charge
      })
    return () => {
      cancelled = true
    }
  }, [])

  /** the first passenger steps forward */
  const start = useCallback(() => {
    setState((s) => (s.request || s.passengers.some((p) => p.phase === 'current') ? s : beginTurn(s, aiRef.current)))
  }, [])

  /* ---------- MCQ answer result (wired to the quiz engine) ---------- */
  /** quizCorrect=true → unlock the seat-pick phase; false → rider leaves */
  const quizResolved = useCallback((quizCorrect: boolean) => {
    setState((s) => {
      const current = s.passengers.find((p) => p.phase === 'current')
      if (!current) return s

      if (quizCorrect) {
        /* the request is guaranteed non-null by beginTurn's fallback,
           but guard anyway — never print "undefined" to the player */
        const prefText = s.request?.text ?? 'a seat of their choice'
        return {
          ...s,
          seatPickActive: true,
          quizFeedback: {
            correct: true,
            message: `✅ Correct! Now pick a seat for ${current.name}: ${prefText}`,
          },
        }
      }

      // failed the MCQ: rider leaves, replacement joins the END of the queue
      const replacement = makeReplacement()
      return {
        ...s,
        passengers: s.passengers
          .map((x) => (x.id === current.id ? { ...x, phase: 'leaving' as PassengerPhase } : x))
          .concat({ ...replacement, phase: 'waiting' as PassengerPhase }),
        request: null,
        seatPickActive: false,
        quizFeedback: {
          correct: false,
          message: `❌ ${current.name} couldn't answer in time and leaves. ${replacement.name} arrives at the stop!`,
        },
      }
    })
  }, [])

  /* ---------- seat picking (after a correct MCQ) ---------- */
  const selectSeat = useCallback((seatId: string) => {
    setState((s) => {
      if (!s.seatPickActive || s.bus[seatId]) return s
      return { ...s, selection: seatId }
    })
  }, [])

  const confirmSeat = useCallback(() => {
    setState((s) => {
      if (!s.seatPickActive || !s.selection || !s.request) return s
      const current = s.passengers.find((p) => p.phase === 'current')
      if (!current) return s

      if (seatMatchesRequest(s.request, s.selection)) {
        // correct seat → board!
        const bus = { ...s.bus, [s.selection]: current.id }
        return {
          ...s,
          bus,
          passengers: s.passengers.map((x) =>
            x.id === current.id
              ? { ...x, phase: 'boarding' as PassengerPhase, animatingSeat: s.selection ?? undefined }
              : x,
          ),
          boarded: s.boarded + 1,
          departing: s.boarded + 1 >= TARGET_PASSENGERS,
          seatPickActive: false,
          request: null,
          selection: null,
          seatFeedback: {
            correct: true,
            message: `🎉 ${current.name} loves the ${seatById(s.selection).isWindow ? 'window' : 'seat'} — boarding now!`,
          },
        }
      }

      // wrong seat: they refuse it, pick again (quiz already passed)
      return {
        ...s,
        selection: null,
        seatFeedback: {
          correct: false,
          message: `🤔 That seat doesn't match what ${current.name} asked for. Try another!`,
        },
      }
    })
  }, [])

  /* ---------- animation settle → next turn ---------- */
  const settle = useCallback(() => {
    setState((s) => {
      let passengers = s.passengers
      const boardingRider = passengers.find((p) => p.phase === 'boarding')
      if (boardingRider) {
        passengers = passengers.map((x) =>
          x.id === boardingRider.id
            ? { ...x, phase: 'seated' as PassengerPhase, animatingSeat: undefined }
            : x,
        )
      }
      const leavingRider = passengers.find((p) => p.phase === 'leaving')
      if (leavingRider) {
        passengers = passengers.filter((x) => x.id !== leavingRider.id)
      }

      if (s.boarded >= TARGET_PASSENGERS) {
        return { ...s, passengers, departing: true, request: null, quizFeedback: null, seatFeedback: null }
      }
      return beginTurn({ ...s, passengers, quizFeedback: null, seatFeedback: null }, aiRef.current)
    })
  }, [])

  const restart = useCallback(() => {
    replacementCounter = 0
    setState(freshState())
    /* new session → fetch fresh AI preferences (best effort, falls back silently) */
    fetch(apiUrl('/api/generate-preferences'), { method: 'POST' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { characterIds: string[]; preferences: string[] }) => {
        if (!data?.characterIds || !data?.preferences) return
        const map: Record<string, string> = {}
        data.characterIds.forEach((id: string, i: number) => {
          map[id] = data.preferences[i]
        })
        setAiPreferences(map)
      })
      .catch(() => {
        // keep the previous (or null) preferences — deterministic flow still works
      })
  }, [])

  return {
    ...state,
    current: state.passengers.find((p) => p.phase === 'current') ?? null,
    waiting: state.passengers.filter((p) => p.phase === 'waiting'),
    seatedIds: state.passengers.filter((p) => p.phase === 'seated' || p.phase === 'boarding').map((p) => p.id),
    aiPreferences,
    start,
    quizResolved,
    selectSeat,
    confirmSeat,
    settle,
    restart,
  }
}
