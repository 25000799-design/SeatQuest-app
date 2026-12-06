/* ============================================================
   puzzleLogic — seating requests and seat matching.

   Each rider states a seat request; after passing the MCQ the
   player picks an EMPTY seat on the bus that satisfies it.
   Requests are generated from the real bus state so a matching
   seat always exists.
   ============================================================ */
import {
  BUS_SEATS,
  FRONT_SEATS,
  BACK_SEATS,
  WINDOW_SEATS,
   AISLE_SEATS,
   seatsBeside,
   seatsBehind,
   seatsFacing,
 } from './seatMap'
 import { ORIGINAL_LOOKS } from './students'

export type RequestType =
  | 'any'
  | 'window'
  | 'aisle'
  | 'front'
  | 'back'
  | 'window-front'
  | 'back-window'
  | 'back-aisle'
  | 'window-away'
  | 'beside'
  | 'behind'
  | 'facing'
  | `beside:${string}`

export interface SeatRequestPuzzle {
  id: string
  text: string
  type: RequestType
  hint: string
  /** every empty seat that satisfies the request right now */
  validSeats: string[]
}

type BusState = Record<string, string | null>

interface RequestDef {
  type: RequestType
  text: string
  hint: string
  matches: (seatId: string) => boolean
  /** extra constraint on which seats could even qualify */
  pool: string[]
  /** relational requests depend on who already sits where: they compute their own valid seats */
  valid?: (bus: BusState) => string[]
}

const occupied = (bus: BusState, id: string) => !!bus[id]
/** empty seats that satisfy a relation to an already-seated passenger */
const emptyNextTo = (bus: BusState, related: (id: string) => string[]) =>
  BUS_SEATS.map((s) => s.id).filter((id) => !occupied(bus, id) && related(id).some((o) => occupied(bus, o)))

const DEFS: RequestDef[] = [
  {
    type: 'any', text: 'Any free seat is fine — I am easy!', hint: 'Every empty seat works here.',
    matches: () => true, pool: BUS_SEATS.map((s) => s.id),
  },
  {
    type: 'window', text: 'I love the view — a window seat, please!',
    hint: 'Window seats hug the outer edge of the bus.',
    matches: (s) => WINDOW_SEATS.includes(s), pool: WINDOW_SEATS,
  },
  {
    type: 'aisle', text: 'I get up often — an aisle seat works best.',
    hint: 'Aisle seats are on the inner edge, next to the walkway.',
    matches: (s) => AISLE_SEATS.includes(s), pool: AISLE_SEATS,
  },
  {
    type: 'front', text: 'I get carsick at the back — near the front, please!',
    hint: 'The front section is right behind the driver.',
    matches: (s) => FRONT_SEATS.includes(s), pool: FRONT_SEATS,
  },
  {
    type: 'back', text: 'I want to nap — a seat at the back, please!',
    hint: 'The back section is the rearmost part of the bus.',
    matches: (s) => BACK_SEATS.includes(s), pool: BACK_SEATS,
  },
  {
    type: 'window-front', text: 'A window seat near the front — I love morning views!',
    hint: 'Both conditions: window AND the front section.',
    matches: (s) => WINDOW_SEATS.includes(s) && FRONT_SEATS.includes(s), pool: WINDOW_SEATS,
  },
  {
    type: 'back-window', text: 'A window seat at the back — napping with a view!',
    hint: 'Both conditions: window AND the back section.',
    matches: (s) => WINDOW_SEATS.includes(s) && BACK_SEATS.includes(s), pool: WINDOW_SEATS,
  },
  {
    type: 'back-aisle', text: 'An aisle seat at the back — easy exit, comfy vibes.',
    hint: 'Both conditions: aisle AND the back section.',
    matches: (s) => AISLE_SEATS.includes(s) && BACK_SEATS.includes(s), pool: AISLE_SEATS,
  },
  {
    type: 'window-away', text: 'A window seat, but not at the front — too bright up there!',
    hint: 'Window AND not in the front section.',
    matches: (s) => WINDOW_SEATS.includes(s) && !FRONT_SEATS.includes(s), pool: WINDOW_SEATS,
  },
  {
    type: 'beside', text: 'I would love some company — a seat right beside another passenger!',
    hint: 'Pick an empty seat on the same bench as a seat that is already taken.',
    matches: () => true, pool: [],
    valid: (bus) => emptyNextTo(bus, seatsBeside),
  },
  {
    type: 'behind', text: 'Can I sit directly behind another passenger?',
    hint: 'Same row, one seat further back from a student who is already seated.',
    matches: () => true, pool: [],
    valid: (bus) => emptyNextTo(bus, (id) => {
      // an empty seat is "behind" someone if that someone sits in front of it
      const front: string[] = []
      for (const s of BUS_SEATS) if (seatsBehind(s.id).includes(id)) front.push(s.id)
      return front
    }),
  },
  {
    type: 'facing', text: 'I want to chat — a seat facing another passenger!',
    hint: 'Facing seats sit in pairs around the little tables at the back of the bus.',
    matches: () => true, pool: [],
    valid: (bus) => emptyNextTo(bus, seatsFacing),
  },
]

/* ramp: combo requests unlock as the bus fills up */
const UNLOCK_AT: Record<RequestType, number> = {
  'any': 0, 'window': 0, 'aisle': 0, 'front': 0, 'back': 0,
  'window-front': 2, 'back-window': 3, 'back-aisle': 4,
  'window-away': 1, 'beside': 2, 'behind': 3, 'facing': 3,
}

/** generate a request that has at least one valid empty seat right now */
export function generateRequest(bus: BusState, boardedCount: number): SeatRequestPuzzle {
  const isFree = (id: string) => !bus[id]

  const options = DEFS.filter((d) => boardedCount >= UNLOCK_AT[d.type])
  const shuffled = [...options].sort(() => Math.random() - 0.5)

  // prefer requests with at least one valid seat
  for (const d of shuffled) {
    const validSeats = d.valid
      ? d.valid(bus).filter(isFree)
      : d.pool.filter(isFree).filter(d.matches)
    if (validSeats.length > 0) {
      return {
        id: `req-${d.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: d.type, text: d.text, hint: d.hint, validSeats,
      }
    }
  }

  // fallback: any empty seat
  const anyEmpty = BUS_SEATS.filter((s) => isFree(s.id)).map((s) => s.id)
  const d = DEFS[0]
  return { id: `req-any-${Date.now()}`, type: 'any', text: d.text, hint: d.hint, validSeats: anyEmpty }
}

/* ---------- AI preference support ----------
   Used by usePuzzleGame to turn an AI-assigned RequestType into a
   real request, with a satisfiability check so the game never
   shows a request no seat can fulfil. */

/** does this request type have at least one valid empty seat right now? */
export function isTypeStillSatisfiable(type: RequestType, bus: BusState): boolean {
  const friend = besideTargetId(type)
  if (friend) {
    // sit-with-friend: the friend must already occupy a seat that has
    // at least one empty adjacent seat
    const friendSeat = Object.entries(bus).find(([, occupant]) => occupant === friend)?.[0]
    if (!friendSeat) return false
    return seatsBeside(friendSeat).some((s) => !bus[s])
  }
  const d = DEFS.find((def) => def.type === type)
  if (!d) return false
  const isFree = (id: string) => !bus[id]
  const validSeats = d.valid
    ? d.valid(bus).filter(isFree)
    : d.pool.filter(isFree).filter(d.matches)
  return validSeats.length > 0
}

/** the friend id inside a "beside:<id>" request type, null otherwise */
export function besideTargetId(type: RequestType): string | null {
  if (!type.startsWith('beside:')) return null
  return type.slice('beside:'.length).trim()
}

/** the passenger display name for a character id (falls back to the id) */
function friendDisplayName(id: string): string {
  return ORIGINAL_LOOKS[id]?.name ?? id.charAt(0).toUpperCase() + id.slice(1)
}

/** build a request of an EXACT type (AI preference), or null if unsatisfiable */
export function buildRequestFromType(
  type: RequestType,
  bus: BusState,
  boardedCount: number,
): SeatRequestPuzzle | null {
  const friend = besideTargetId(type)
  if (friend) {
    // sit-with-friend: valid seats are the empty seats adjacent to the
    // friend's current seat — unsatisfiable until the friend boards
    const friendSeat = Object.entries(bus).find(([, occupant]) => occupant === friend)?.[0]
    if (!friendSeat) return null
    const validSeats = seatsBeside(friendSeat).filter((s) => !bus[s])
    if (validSeats.length === 0) return null
    const name = friendDisplayName(friend)
    return {
      id: `req-beside-${friend}-${Date.now()}`,
      type,
      text: `I want to sit with ${name}! Any seat right beside them is perfect.`,
      hint: `Pick an empty seat directly next to where ${name} is sitting.`,
      validSeats,
    }
  }
  const d = DEFS.find((def) => def.type === type)
  if (!d || boardedCount < UNLOCK_AT[d.type]) return null
  const isFree = (id: string) => !bus[id]
  const validSeats = d.valid
    ? d.valid(bus).filter(isFree)
    : d.pool.filter(isFree).filter(d.matches)
  if (validSeats.length === 0) return null
  return {
    id: `req-${d.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: d.type, text: d.text, hint: d.hint, validSeats,
  }
}

/** does the chosen seat satisfy the request? */
export function seatMatchesRequest(request: SeatRequestPuzzle, seatId: string): boolean {
  return request.validSeats.includes(seatId)
}
