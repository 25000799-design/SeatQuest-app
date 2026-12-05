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
} from './seatMap'

export type RequestType =
  | 'any'
  | 'window'
  | 'aisle'
  | 'front'
  | 'back'
  | 'window-front'
  | 'back-window'
  | 'back-aisle'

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
}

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
]

/* ramp: combo requests unlock as the bus fills up */
const UNLOCK_AT: Record<RequestType, number> = {
  'any': 0, 'window': 0, 'aisle': 0, 'front': 0, 'back': 0,
  'window-front': 2, 'back-window': 3, 'back-aisle': 4,
}

/** generate a request that has at least one valid empty seat right now */
export function generateRequest(bus: BusState, boardedCount: number): SeatRequestPuzzle {
  const isFree = (id: string) => !bus[id]

  const options = DEFS.filter((d) => boardedCount >= UNLOCK_AT[d.type])
  const shuffled = [...options].sort(() => Math.random() - 0.5)

  // prefer requests with at least one valid seat
  for (const d of shuffled) {
    const validSeats = d.pool.filter(isFree).filter(d.matches)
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

/** does the chosen seat satisfy the request? */
export function seatMatchesRequest(request: SeatRequestPuzzle, seatId: string): boolean {
  return request.validSeats.includes(seatId)
}
