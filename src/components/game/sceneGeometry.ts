/* sceneGeometry — where everything sits on the game stage.

   The stage is a fixed 1200×600 canvas; every position here is a
   percentage of it, so the bus, the bus stop and the walking
   characters always line up however big the screen is. */
import { BUS_SEATS, DOOR_X, AISLE_Y } from '../../game/seatMap'
import type { BusSeat } from '../../game/seatMap'

/** the bus box inside the stage (% of stage width/height) */
export const BUS = { left: 2, top: 10, w: 70, h: 60 }
/** the seating area inside the bus box (% of the bus box) */
export const INTERIOR = { left: 5, top: 16.1, w: 85, h: 65.6 }

export interface Pt { x: number; y: number }

/** % position (of the stage) of a point given in bus-interior % */
export const toStage = (ix: number, iy: number): Pt => ({
  x: BUS.left + (BUS.w * (INTERIOR.left + (INTERIOR.w * ix) / 100)) / 100,
  y: BUS.top + (BUS.h * (INTERIOR.top + (INTERIOR.h * iy) / 100)) / 100,
})

export const seatStagePos = (seat: BusSeat): Pt => toStage(seat.x, seat.y)

/** walking route landmarks (stage %) */
export const DOOR = {
  outside: { x: toStage(DOOR_X, 0).x, y: 76 },                    // on the pavement, in front of the door
  step: { x: toStage(DOOR_X, 0).x, y: BUS.top + BUS.h * 0.86 },   // in the doorway
  aisle: { x: toStage(DOOR_X, AISLE_Y).x, y: toStage(0, AISLE_Y).y },
}
export const AISLE_STAGE_Y = toStage(0, AISLE_Y).y

/* ---------- bus stop queue ---------- */
export interface Slot extends Pt { scale: number; z: number }

/** the rider whose turn it is steps forward, closest to the door */
export const CURRENT_SLOT: Slot = { x: 67.2, y: 86, scale: 1.2, z: 30 }

/** 10 waiting spots: two tidy rows (front row on the pavement, back row behind) */
export const QUEUE_SLOTS: Slot[] = (() => {
  const out: Slot[] = []
  for (let i = 0; i < 5; i++) {
    out.push({ x: 73.8 + i * 5.2, y: 86, scale: 1, z: 20 })
    out.push({ x: 76.4 + i * 5.2, y: 77.4, scale: 0.92, z: 10 })
  }
  return out
})()

/** seat lookup by id */
export const SEAT_POS: Record<string, Pt> = Object.fromEntries(
  BUS_SEATS.map((s) => [s.id, seatStagePos(s)]),
)
