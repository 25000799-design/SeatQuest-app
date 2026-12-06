/* GameStage — the whole illustrated environment on ONE continuous canvas:
   street + bus (with its interior) + the bus stop waiting area beside it,
   and every student standing, stepping forward, boarding or leaving.

   It is driven entirely by usePuzzleGame's state; it only draws it.
   - waiting riders keep stable keys, so when the queue shifts they
     slide to their new spot (CSS transition on left/top)
   - the current rider steps forward to the spotlight spot by the door
   - boarding riders walk door → aisle → seat (CSS keyframes)
   - leaving riders walk away; replacements arrive from the right */
import type { CSSProperties } from 'react'
import type { Passenger } from '../../game/usePuzzleGame'
import BusCutaway from './BusCutaway'
import StudentAvatar from './StudentAvatar'
import {
  AISLE_STAGE_Y, CURRENT_SLOT, DOOR, QUEUE_SLOTS, SEAT_POS,
} from './sceneGeometry'

interface Props {
  passengers: Passenger[]
  bus: Record<string, string | null>
  seatPickActive: boolean
  selection: string | null
  onSelectSeat: (seatId: string) => void
}

/* ---------- backdrop: sky, skyline, road, curb, pavement, bus stop furniture ---------- */
function Scenery({ waitingCount }: { waitingCount: number }) {
  return (
    <>
      <svg className="sq-scenery" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sqSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#CFC6F2" />
            <stop offset="1" stopColor="#C3D3F0" />
          </linearGradient>
          <pattern id="sqTiles" width="72" height="44" patternUnits="userSpaceOnUse">
            <rect width="72" height="44" fill="#FBF8FF" />
            <path d="M0 0.5 H72 M0 22.5 H72 M36 0 V22 M0 22 V44 M72 22 V44" stroke="#6C55C9" strokeOpacity=".06" strokeWidth="2" fill="none" />
          </pattern>
          <pattern id="sqCobble" width="40" height="26" patternUnits="userSpaceOnUse">
            <rect width="40" height="26" fill="#EAE3FA" />
            <path d="M0 0.5 H40 M20 0 V13 M0 13 V26 M40 13 V26 M0 13.5 H40" stroke="#6C55C9" strokeOpacity=".12" strokeWidth="1.6" fill="none" />
          </pattern>
        </defs>

        {/* sky + skyline */}
        <rect width="1200" height="600" fill="url(#sqSky)" />
        <g className="sq-cloud sq-cloud-a"><ellipse cx="180" cy="24" rx="52" ry="12" fill="#fff" opacity=".9" /><ellipse cx="214" cy="18" rx="30" ry="12" fill="#fff" opacity=".9" /></g>
        <g className="sq-cloud sq-cloud-b"><ellipse cx="760" cy="20" rx="60" ry="11" fill="#fff" opacity=".85" /><ellipse cx="800" cy="14" rx="30" ry="11" fill="#fff" opacity=".85" /></g>

        {/* road */}
        <rect x="0" y="56" width="888" height="388" fill="#CBC5E6" />
        <rect x="0" y="56" width="888" height="5" fill="#8F7DE0" opacity=".18" />
                        {/* curb */}
        <rect x="0" y="444" width="888" height="14" fill="#FFFFFF" stroke="#8F7DE0" strokeWidth="2" />
        
        {/* platform + walkway pavement */}
        <rect x="888" y="56" width="312" height="402" fill="url(#sqTiles)" />
        <rect x="0" y="458" width="1200" height="92" fill="url(#sqTiles)" />
        <rect x="0" y="550" width="1200" height="50" fill="#EFE9FC" />
        <rect x="882" y="56" width="12" height="402" fill="#FFFFFF" stroke="#8F7DE0" strokeWidth="2" />

        {/* shelter */}
        <g stroke="#8F7DE0" strokeWidth="2" strokeLinejoin="round">
          <rect x="958" y="170" width="206" height="132" rx="6" fill="#DCE8FD" opacity=".9" />
          <path d="M980 300 L1010 178 M1040 300 L1070 178" stroke="#fff" strokeWidth="6" opacity=".55" strokeLinecap="round" />
          <rect x="954" y="298" width="214" height="9" rx="4" fill="#8F7DE0" />
          <rect x="948" y="152" width="226" height="20" rx="10" fill="#B5A5F5" />
          <rect x="954" y="170" width="8" height="136" fill="#6C55C9" />
          <rect x="1160" y="170" width="8" height="136" fill="#6C55C9" />
          {/* bench */}
          <rect x="990" y="262" width="142" height="12" rx="5" fill="#FFA982" />
          <rect x="996" y="274" width="8" height="26" fill="#8F7DE0" />
          <rect x="1118" y="274" width="8" height="26" fill="#8F7DE0" />
        </g>

        {/* bus stop sign: pole beside the bus, near the entrance */}
        <g stroke="#26243D" strokeWidth="2.5" strokeLinejoin="round">
          <rect x="903" y="200" width="9" height="258" rx="3" fill="#6C55C9" />
          <circle cx="907.5" cy="158" r="38" fill="#8DB9F5" />
          <rect x="887" y="140" width="41" height="30" rx="8" fill="#fff" />
          <rect x="892" y="146" width="8" height="9" rx="2" fill="#8DB9F5" strokeWidth="1.5" />
          <rect x="903.5" y="146" width="8" height="9" rx="2" fill="#8DB9F5" strokeWidth="1.5" />
          <rect x="915" y="146" width="8" height="9" rx="2" fill="#8DB9F5" strokeWidth="1.5" />
          <circle cx="897" cy="172" r="4.6" fill="#8F7DE0" />
          <circle cx="918" cy="172" r="4.6" fill="#8F7DE0" />
          <rect x="866" y="204" width="83" height="24" rx="9" fill="#FFD16F" />
        </g>
      </svg>

      {/* sign labels (HTML so the count stays live and crisp) */}
      <span className="sq-sign-text">BUS STOP</span>
      <span className="sq-sign-count">{waitingCount} waiting</span>
    </>
  )
}

interface RiderProps {
  p: Passenger
  slot: { x: number; y: number; scale: number; z: number }
  index: number
  seatPickActive: boolean
}

function Rider({ p, slot, index, seatPickActive }: RiderProps) {
  const style: Record<string, string | number> = {
    left: `${slot.x}%`,
    top: `${slot.y}%`,
    zIndex: slot.z,
    '--s': slot.scale,
    '--i': index,
  }

  if (p.phase === 'boarding' && p.animatingSeat) {
    const seat = SEAT_POS[p.animatingSeat]
    Object.assign(style, {
      '--x0': `${slot.x}%`, '--y0': `${slot.y}%`, '--s0': slot.scale,
      '--xd': `${DOOR.step.x}%`, '--yw': `${DOOR.outside.y}%`, '--yd': `${DOOR.step.y}%`,
      '--ya': `${AISLE_STAGE_Y}%`, '--xs': `${seat.x}%`, '--ys': `${seat.y + 1.6}%`,
      zIndex: 40,
    })
  }
  if (p.phase === 'leaving') {
    Object.assign(style, { '--x0': `${slot.x}%`, '--y0': `${slot.y}%`, '--s0': slot.scale, zIndex: 40 })
  }

  const mood = p.phase === 'leaving' ? 'worried' : p.phase === 'boarding' || (p.phase === 'current' && seatPickActive) ? 'excited' : 'default'

  return (
    <div className={`sq-rider ${p.phase}`} style={style as CSSProperties} title={p.name}>
      <div className="sq-rider-figure">
        <StudentAvatar riderId={p.id} view="full" mood={mood} />
      </div>
      {p.phase === 'current' && (
        <>
          <span className="sq-spot" aria-hidden="true" />
          <span className="sq-nametag">{p.name}</span>
          <span className="sq-bubble" role="status">
            {seatPickActive ? 'Pick my seat!' : 'Help me board!'}
          </span>
        </>
      )}
    </div>
  )
}

export default function GameStage({ passengers, bus, seatPickActive, selection, onSelectSeat }: Props) {
  const waiting = passengers.filter((p) => p.phase === 'waiting')
  const names: Record<string, string> = {}
  passengers.forEach((p) => { names[p.id] = p.name })
  const arriving = passengers.find((p) => p.phase === 'boarding')?.animatingSeat ?? null

  const riders = passengers.filter((p) => p.phase !== 'seated')
  const overflow = Math.max(0, waiting.length - QUEUE_SLOTS.length)

  return (
    <div className="sq-stage" role="group" aria-label="Bus and bus stop">
      <Scenery waitingCount={waiting.length} />

      <BusCutaway
        bus={bus}
        names={names}
        seatPickActive={seatPickActive}
        selection={selection}
        arrivingSeat={arriving}
        onSelectSeat={onSelectSeat}
      />

      {riders.map((p) => {
        const wi = waiting.findIndex((w) => w.id === p.id)
        const slot =
          p.phase === 'waiting'
            ? QUEUE_SLOTS[Math.min(wi, QUEUE_SLOTS.length - 1)]
            : CURRENT_SLOT
        // anyone beyond the last slot hides behind the queue rather than crowding it
        const hidden = p.phase === 'waiting' && wi >= QUEUE_SLOTS.length
        return hidden ? null : (
          <Rider key={p.id} p={p} slot={slot} index={Math.max(wi, 0)} seatPickActive={seatPickActive} />
        )
      })}

      {overflow > 0 && <span className="sq-overflow">+{overflow} more</span>}
    </div>
  )
}
