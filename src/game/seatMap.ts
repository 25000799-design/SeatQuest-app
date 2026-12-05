/* ============================================================
   seatMap — the static bus interior layout.

   Top-down view, front of the bus on the LEFT (like climbing in
   from the right side). 16 seats in a realistic arrangement:
   double bench rows, a 4-seat facing lounge at the back, single
   seats by the driver, and a rear middle seat.

   Every seat has a unique id, grid position, orientation and
   type — the puzzle generator uses these relationships.
   ============================================================ */

export type Orientation = 'forward' | 'backward' | 'left' | 'right'

export type SeatType =
  | 'single'
  | 'double'
  | 'facing'
  | 'window'
  | 'aisle'
  | 'front'
  | 'back'
  | 'middle'

export interface BusSeat {
  id: string                  // 'S1'...'S16'
  row: number                 // grid row (0 = top of the rendered bus)
  col: number                 // grid column (0 = front of the bus)
  orientation: Orientation    // direction the seat faces
  isWindow: boolean
  isAisle: boolean
  isFront: boolean            // front section (driver area)
  isBack: boolean             // back section (last rows)
  kind: 'single' | 'double' | 'facing-lounge'
}

export const BUS_SEATS: BusSeat[] = [
  /* --- front section: driver area, 2 singles behind the driver --- */
  { id: 'S1',  row: 0, col: 1, orientation: 'forward', isWindow: false, isAisle: false, isFront: true,  isBack: false, kind: 'single' },
  { id: 'S2',  row: 2, col: 1, orientation: 'forward', isWindow: true,  isAisle: false, isFront: true,  isBack: false, kind: 'single' },

  /* --- middle section: 5 double-bench rows (window + aisle pairs) --- */
  { id: 'S3',  row: 0, col: 3, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S4',  row: 0, col: 4, orientation: 'forward', isWindow: false, isAisle: true,  isFront: false, isBack: false, kind: 'double' },
  { id: 'S5',  row: 2, col: 3, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S6',  row: 2, col: 4, orientation: 'forward', isWindow: false, isAisle: true,  isFront: false, isBack: false, kind: 'double' },
  { id: 'S7',  row: 0, col: 6, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S8',  row: 0, col: 7, orientation: 'forward', isWindow: false, isAisle: true,  isFront: false, isBack: false, kind: 'double' },
  { id: 'S9',  row: 2, col: 6, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S10', row: 2, col: 7, orientation: 'forward', isWindow: false, isAisle: true,  isFront: false, isBack: false, kind: 'double' },
  { id: 'S11', row: 0, col: 9, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S12', row: 0, col: 10, orientation: 'forward', isWindow: false, isAisle: true, isFront: false, isBack: false, kind: 'double' },
  { id: 'S13', row: 2, col: 9, orientation: 'forward', isWindow: true,  isAisle: false, isFront: false, isBack: false, kind: 'double' },
  { id: 'S14', row: 2, col: 10, orientation: 'forward', isWindow: false, isAisle: true, isFront: false, isBack: false, kind: 'double' },

  /* --- back section: middle single + 4-seat facing lounge --- */
  { id: 'S15', row: 1, col: 12, orientation: 'forward', isWindow: false, isAisle: true,  isFront: false, isBack: true, kind: 'single' },
  { id: 'S16', row: 1, col: 13, orientation: 'backward', isWindow: true,  isAisle: false, isFront: false, isBack: true, kind: 'facing-lounge' },
]

/* seats that directly neighbour each other (beside, same row, adjacent col) */
export const BESIDE_PAIRS: [string, string][] = [
  ['S3', 'S4'], ['S5', 'S6'], ['S7', 'S8'], ['S9', 'S10'], ['S11', 'S12'], ['S13', 'S14'],
]

/* facing pairs: lounge seat S16 faces S15; and lounge rows face each other */
export const FACING_PAIRS: [string, string][] = [
  ['S15', 'S16'],
]

/* seat directly behind another (same col band, next row down) */
export const BEHIND_PAIRS: [string, string][] = [
  ['S1', 'S2'],   // S2 is behind S1
  ['S3', 'S5'], ['S4', 'S6'], ['S5', 'S7'], ['S6', 'S8'],
  ['S7', 'S9'], ['S8', 'S10'], ['S9', 'S11'], ['S10', 'S12'],
  ['S11', 'S13'], ['S12', 'S14'],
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

export function seatsBehind(id: string): string[] {
  const out: string[] = []
  for (const [front, behind] of BEHIND_PAIRS) {
    if (front === id) out.push(behind)
  }
  return out
}

export const TARGET_PASSENGERS = 10
