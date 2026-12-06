/* ============================================================
   seatMap — the static bus interior layout.

   Top-down cutaway, the bus FACES RIGHT: the driver and the
   entrance door are at the front (right), the rear lounge is at
   the left. 16 seats in a varied arrangement:

     • a 3-seat rear bench
     • two pairs of seats FACING each other (rear lounge, with tables)
     • four forward-facing DOUBLE seats (window + aisle side by side)
     • a single seat behind the driver

   Every seat has a unique id, a position (x/y in % of the bus
   interior), an orientation and a type. The puzzle generator uses
   the pair lists below, so questions always match the real layout.
   ============================================================ */

export type Orientation = 'forward' | 'backward'

/** how the seat is built into the bus */
export type SeatKind = 'single' | 'bench' | 'double' | 'facing'

export interface BusSeat {
  id: string                  // 'S1'...'S16'
  x: number                   // % along the bus (0 = rear, 100 = front)
  y: number                   // % across the bus (0 = top wall, 100 = bottom wall)
  orientation: Orientation    // forward = faces the front of the bus (right)
  kind: SeatKind
  isWindow: boolean
  isAisle: boolean
  isFront: boolean            // front section (behind the driver / by the door)
  isBack: boolean             // back section (rear bench + lounge)
}

const seat = (
  id: string, x: number, y: number, orientation: Orientation, kind: SeatKind,
  isWindow: boolean,
): BusSeat => ({
  id, x, y, orientation, kind,
  isWindow,
  isAisle: !isWindow,
  isFront: x >= 55,
  isBack: x <= 34,
})

export const BUS_SEATS: BusSeat[] = [
  /* rear bench (back) */
  seat('S1',  6, 14, 'forward',  'bench',  true),
  seat('S2',  6, 50, 'forward',  'bench',  false),
  seat('S3',  6, 86, 'forward',  'bench',  true),

  /* rear lounge: two pairs facing each other across a table */
  seat('S4', 17, 14, 'forward',  'facing', true),
  seat('S5', 29, 14, 'backward', 'facing', true),
  seat('S6', 17, 86, 'forward',  'facing', true),
  seat('S7', 29, 86, 'backward', 'facing', true),

  /* middle: forward-facing double seats (window + aisle) */
  seat('S8',  44, 14, 'forward', 'double', true),
  seat('S9',  44, 32.5, 'forward', 'double', false),
  seat('S12', 44, 67.5, 'forward', 'double', false),
  seat('S13', 44, 86, 'forward', 'double', true),

  /* front: double seats + a single behind the driver */
  seat('S10', 62, 14, 'forward', 'double', true),
  seat('S11', 62, 32.5, 'forward', 'double', false),
  seat('S14', 62, 67.5, 'forward', 'double', false),
  seat('S15', 62, 86, 'forward', 'double', true),
  seat('S16', 79, 14, 'forward', 'single', true),
]

/** where the entrance door and the aisle sit (same % system) — used by walk animations */
export const DOOR_X = 88
export const AISLE_Y = 50

/* seats that directly neighbour each other on the same bench */
export const BESIDE_PAIRS: [string, string][] = [
  ['S1', 'S2'], ['S2', 'S3'],
  ['S8', 'S9'], ['S10', 'S11'], ['S12', 'S13'], ['S14', 'S15'],
]

/* seats that face each other across a table */
export const FACING_PAIRS: [string, string][] = [
  ['S4', 'S5'], ['S6', 'S7'],
]

/* [seat in front, seat directly behind it] — both forward-facing, same row */
export const BEHIND_PAIRS: [string, string][] = [
  ['S16', 'S10'], ['S10', 'S8'], ['S11', 'S9'], ['S14', 'S12'], ['S15', 'S13'],
  ['S4', 'S1'], ['S6', 'S3'],
]

export const seatById = (id: string): BusSeat =>
  BUS_SEATS.find((s) => s.id === id)!

export const FRONT_SEATS = BUS_SEATS.filter((s) => s.isFront).map((s) => s.id)
export const BACK_SEATS = BUS_SEATS.filter((s) => s.isBack).map((s) => s.id)
export const WINDOW_SEATS = BUS_SEATS.filter((s) => s.isWindow).map((s) => s.id)
export const AISLE_SEATS = BUS_SEATS.filter((s) => s.isAisle).map((s) => s.id)
export const SINGLE_SEATS = BUS_SEATS.filter((s) => s.kind === 'single').map((s) => s.id)

/* seats beside a given seat (from BESIDE_PAIRS) */
export function seatsBeside(id: string): string[] {
  const out: string[] = []
  for (const [a, b] of BESIDE_PAIRS) {
    if (a === id) out.push(b)
    if (b === id) out.push(a)
  }
  return out
}

export function seatsFacing(id: string): string[] {
  const out: string[] = []
  for (const [a, b] of FACING_PAIRS) {
    if (a === id) out.push(b)
    if (b === id) out.push(a)
  }
  return out
}

/** the seat(s) directly behind `id` */
export function seatsBehind(id: string): string[] {
  const out: string[] = []
  for (const [front, behind] of BEHIND_PAIRS) {
    if (front === id) out.push(behind)
  }
  return out
}

/** the seat(s) that `id` sits directly behind */
export function seatsInFrontOf(id: string): string[] {
  const out: string[] = []
  for (const [front, behind] of BEHIND_PAIRS) {
    if (behind === id) out.push(front)
  }
  return out
}

export const TARGET_PASSENGERS = 10
