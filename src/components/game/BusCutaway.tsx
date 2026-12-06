/* BusCutaway — the big illustrated bus: a top-down cutaway with a
   visible interior, windows, wheels, driver cab, entrance door and
   16 clickable seats.

   Purely visual + a selection callback: every rule lives in
   usePuzzleGame / puzzleLogic. Seats come from game/seatMap. */
import { BUS_SEATS } from '../../game/seatMap'
import type { BusSeat } from '../../game/seatMap'
import StudentAvatar from './StudentAvatar'
import { BUS, INTERIOR } from './sceneGeometry'

interface Props {
  bus: Record<string, string | null>                 // seatId → passengerId
  names: Record<string, string>                      // passengerId → name
  seatPickActive: boolean
  selection: string | null
  /** seat whose passenger is still walking in (avatar appears when they arrive) */
  arrivingSeat: string | null
  onSelectSeat: (seatId: string) => void
}

const kindLabel: Record<BusSeat['kind'], string> = {
  single: 'single seat',
  bench: 'rear bench',
  double: 'double seat',
  facing: 'facing seat',
}

function seatDescription(seat: BusSeat): string {
  const bits = [kindLabel[seat.kind]]
  if (seat.isWindow) bits.push('window')
  if (seat.isAisle) bits.push('aisle')
  if (seat.isFront) bits.push('front')
  if (seat.isBack) bits.push('back')
  bits.push(seat.orientation === 'forward' ? 'faces forward' : 'faces backward')
  return bits.join(', ')
}

export default function BusCutaway({ bus, names, seatPickActive, selection, arrivingSeat, onSelectSeat }: Props) {
  return (
    <div
      className="sq-bus"
      style={{ left: `${BUS.left}%`, top: `${BUS.top}%`, width: `${BUS.w}%`, height: `${BUS.h}%` }}
    >
      <svg className="sq-bus-art" viewBox="0 0 840 360" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id="busBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8E7BE6" />
            <stop offset="1" stopColor="#6B57CE" />
          </linearGradient>
          <linearGradient id="busFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FBF9FF" />
            <stop offset="1" stopColor="#EFEAFF" />
          </linearGradient>
        </defs>
        {/* soft shadow on the road */}
        <ellipse cx="420" cy="350" rx="404" ry="9" fill="#26243D" opacity=".14" />

        {/* body */}
        <rect x="8" y="10" width="826" height="312" rx="30" fill="url(#busBody)" stroke="#26243D" strokeWidth="3" />
        {/* roof wall with windows */}
        <rect x="14" y="14" width="814" height="40" rx="22" fill="#5E4BB8" />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i}>
            <rect x={44 + i * 76} y="21" width="62" height="25" rx="7" fill="#DCE8FD" stroke="#26243D" strokeWidth="2" />
            <path d={`M${54 + i * 76} 44 L${70 + i * 76} 23`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
          </g>
        ))}

        {/* cab + windscreen */}
        <rect x="738" y="58" width="78" height="236" rx="10" fill="#E6DFFF" stroke="#26243D" strokeWidth="2" />
        <rect x="810" y="64" width="20" height="224" rx="9" fill="#DCE8FD" stroke="#26243D" strokeWidth="2" />
        <path d="M816 80 L824 120 M816 150 L824 190" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />

        {/* floor */}
        <rect x="20" y="58" width="708" height="236" rx="12" fill="url(#busFloor)" stroke="#26243D" strokeWidth="2.5" />
        {/* aisle runner with direction chevrons */}
        <rect x="24" y="158" width="700" height="36" fill="#E9F6EF" opacity=".9" />
        
        {/* clear zones: WINDOW side (gold) and AISLE side (mint) */}
        <g>
          <rect x="24" y="62" width="700" height="52" rx="8" fill="#FFD16F" opacity=".22" />
          <rect x="24" y="238" width="700" height="52" rx="8" fill="#FFD16F" opacity=".22" />
          <rect x="24" y="114" width="700" height="44" fill="#91D5B5" opacity=".2" />
          <rect x="24" y="194" width="700" height="44" fill="#91D5B5" opacity=".2" />
          <g fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="12" letterSpacing="2" textAnchor="middle">
            <text x="672" y="96" fill="#A9741A">WINDOW</text>
            <text x="566" y="271" fill="#A9741A">WINDOW</text>
            <text x="672" y="180" fill="#2F8A63">AISLE</text>
          </g>
        </g>
        {/* seat backing: one frame per bench so doubles read as doubles */}
        <g stroke="#26243D" strokeOpacity=".18" strokeWidth="2">
          {/* rear bench (3 seats) */}
          <rect x="52" y="66" width="68" height="220" rx="16" fill="#FFE9C9" />
          {/* facing booths: soft rug under each pair */}
          <rect x="122" y="64" width="170" height="54" rx="16" fill="#FBD9E5" />
          <rect x="122" y="232" width="170" height="54" rx="16" fill="#FBD9E5" />
          {/* forward double seats */}
          {[ [322, 66], [451, 66] ].map(([x, y]) => <rect key={`t${x}`} x={x} y={y} width="70" height="92" rx="16" fill="#DCE8FD" />)}
          {[ [322, 194], [451, 194] ].map(([x, y]) => <rect key={`b${x}`} x={x} y={y} width="70" height="92" rx="16" fill="#DCE8FD" />)}
          {/* single seat behind the driver */}
          <rect x="574" y="66" width="68" height="46" rx="14" fill="#D6F0E3" />
        </g>
        {/* little tables between the facing seats */}
        {[91, 261].map((cy) => (
          <g key={cy}>
            <rect x="197" y={cy - 17} width="20" height="34" rx="6" fill="#FFF1D6" stroke="#26243D" strokeWidth="2" />
            <circle cx="207" cy={cy} r="4" fill="#FFD16F" stroke="#26243D" strokeWidth="1.4" />
          </g>
        ))}

        {/* driver's seat and wheel */}
        <rect x="762" y="76" width="34" height="38" rx="9" fill="#8DB9F5" stroke="#26243D" strokeWidth="2" />
        <circle cx="779" cy="95" r="10" fill="#E8BC92" stroke="#26243D" strokeWidth="1.8" />
        <path d="M769 92 Q779 78 789 92 Q779 86 769 92 Z" fill="#26243D" />
        <circle cx="742" cy="95" r="9" fill="none" stroke="#26243D" strokeWidth="3" />
        <circle cx="742" cy="95" r="2.6" fill="#26243D" />

        {/* bottom wall with a gold stripe, door opening and step */}
        <rect x="14" y="296" width="814" height="22" rx="10" fill="#5E4BB8" />
        <path d="M30 307 H636 M706 307 H814" stroke="#FFD16F" strokeWidth="5" strokeLinecap="round" />
        <rect x="638" y="292" width="66" height="34" fill="#F4F0FF" />
        <path d="M638 292 V318 M704 292 V318" stroke="#26243D" strokeWidth="2.5" />
        <rect x="642" y="304" width="58" height="12" rx="3" fill="#FFD16F" stroke="#26243D" strokeWidth="2" />
        <path d="M646 310 H696" stroke="#26243D" strokeWidth="1.6" strokeDasharray="5 4" opacity=".5" />

        <text x="300" y="312" fontFamily="Fraunces, serif" fontWeight="800" fontSize="14" fill="#fff" opacity=".95" letterSpacing="1.5">SeatQuest</text>
        {/* headlight glow */}
        <ellipse cx="846" cy="82" rx="14" ry="22" fill="#FFD16F" opacity=".35" />
        <ellipse cx="846" cy="272" rx="14" ry="22" fill="#FFD16F" opacity=".35" />
        {/* lights */}
        <rect x="826" y="72" width="12" height="20" rx="5" fill="#FFD16F" stroke="#26243D" strokeWidth="2" />
        <rect x="826" y="262" width="12" height="20" rx="5" fill="#FFD16F" stroke="#26243D" strokeWidth="2" />
        <rect x="2" y="262" width="10" height="20" rx="4" fill="#F29BB8" stroke="#26243D" strokeWidth="2" />

        {/* wheels */}
        {[170, 540].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="326" r="31" fill="#26243D" />
            <circle cx={cx} cy="326" r="17" fill="#D8D2F0" stroke="#8F7DE0" strokeWidth="3" />
            <circle cx={cx} cy="326" r="5" fill="#26243D" />
          </g>
        ))}
      </svg>

      {/* entrance marker, sits on the floor right inside the door */}
      <span className="sq-door-tag" style={{ left: `${(670 / 840) * 100}%`, top: `${(268 / 360) * 100}%` }}>▲ ENTRANCE</span>

      {/* seats */}
      <div
        className="sq-interior"
        style={{ left: `${INTERIOR.left}%`, top: `${INTERIOR.top}%`, width: `${INTERIOR.w}%`, height: `${INTERIOR.h}%` }}
      >
        {BUS_SEATS.map((seat) => {
          const occupantId = bus[seat.id]
          const name = occupantId ? names[occupantId] : null
          const arriving = arrivingSeat === seat.id
          const clickable = seatPickActive && !occupantId
          const cls = [
            'sq-seat',
            `facing-${seat.orientation}`,
            `kind-${seat.kind}`,
            occupantId ? 'taken' : 'empty',
            clickable ? 'clickable' : '',
            selection === seat.id ? 'selected' : '',
          ].filter(Boolean).join(' ')
          return (
            <button
              key={seat.id}
              type="button"
              className={cls}
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
              disabled={!clickable}
              onClick={() => clickable && onSelectSeat(seat.id)}
              aria-label={`Seat ${seat.id}, ${seatDescription(seat)}${name ? `, taken by ${name}` : ', empty'}`}
              title={name ? `${name} is sitting here` : `Seat ${seat.id} · ${seatDescription(seat)}`}
            >
              <span className="sq-seat-back" aria-hidden="true" />
              <span className="sq-seat-cushion" aria-hidden="true" />
              {!occupantId && (
                <span className={`sq-seat-tag ${seat.isWindow ? 'w' : 'a'}`} aria-hidden="true">
                  {seat.isWindow ? 'W' : 'A'}
                </span>
              )}
              {occupantId && (
                <span className={`sq-seat-rider ${arriving ? 'arriving' : ''}`}>
                  <StudentAvatar riderId={occupantId} view="bust" mood={arriving ? 'excited' : 'default'} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
