/* StudentAvatar — a stylised, semi-3D illustrated Malaysian secondary
   school student, generated from a StudentLook (see game/students.ts).

   view="full"  → standing figure (bus stop queue, question card)
   view="bust"  → head & shoulders (seated on the bus)
   mood         → temporary expression override (turn-taking, leaving)

   Pure SVG: soft gradients + a thin ink outline so the characters sit
   naturally beside the rest of SeatQuest's sticker-style artwork. */
import { useId } from 'react'
import { lookFor } from '../../game/students'
import type { StudentLook, Pose } from '../../game/students'

const INK = '#26243D'
const SW = 1.6

export type Mood = 'default' | 'excited' | 'worried'

interface Props {
  /** rider id (looks are resolved from it) or an explicit look */
  riderId?: string
  look?: StudentLook
  view?: 'full' | 'bust'
  mood?: Mood
  pose?: Pose
  /** pixel width; omit to size from CSS */
  size?: number
  className?: string
}

/* ---------- colour helpers ---------- */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))))
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

export default function StudentAvatar({ riderId, look: lookProp, view = 'full', mood = 'default', pose, size, className }: Props) {
  const look = lookProp ?? lookFor(riderId ?? 'mai')
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const skinG = `sk${uid}`
  const shirtG = `sh${uid}`
  const skinDark = shade(look.skin, -0.16)
  const skinLight = shade(look.skin, 0.28)
  const hairHi = shade(look.hairColor, 0.22)
  const bagDark = shade(look.bag, -0.25)
  const bottomDark = shade(look.bottom, -0.25)
  const p = pose ?? look.pose
  const isGirl = look.outfit !== 'boy'
  const viewBox = view === 'full' ? '0 0 100 172' : '12 8 76 80'
  const w = size
  const h = size ? size * (view === 'full' ? 1.72 : 80 / 76) : undefined

  /* ---------- arms by pose ---------- */
  const sleeve = '#FFFFFF'
  const arm = (d1: string, d2: string, hand: [number, number], key: string) => (
    <g key={key}>
      <path d={d1} stroke={sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d={d1} stroke={INK} strokeOpacity=".12" strokeWidth="10.8" strokeLinecap="round" fill="none" style={{ mixBlendMode: 'multiply' }} />
      <path d={d2} stroke={look.skin} strokeWidth="6.6" strokeLinecap="round" fill="none" />
      <circle cx={hand[0]} cy={hand[1]} r="3.9" fill={look.skin} stroke={skinDark} strokeWidth=".8" />
    </g>
  )
  const arms = (() => {
    switch (p) {
      case 'wave':
        return [
          arm('M34 70 Q29 82 30 92', 'M30 90 L31 103', [31, 104], 'l'),
          arm('M66 70 Q78 70 80 62', 'M80 62 L81 50', [81, 47], 'r'),
        ]
      case 'hip':
        return [
          arm('M34 70 Q24 80 26 90', 'M26 90 L36 98', [37, 99], 'l'),
          arm('M66 70 Q76 80 74 90', 'M74 90 L64 98', [63, 99], 'r'),
        ]
      case 'phone':
        return [
          arm('M34 70 Q29 82 30 92', 'M30 90 L31 103', [31, 104], 'l'),
          arm('M66 70 Q72 84 66 90', 'M66 90 L56 82', [55, 80], 'r'),
        ]
      case 'cross':
        return [
          arm('M34 70 Q31 88 36 92', 'M36 92 L60 90', [61, 90], 'l'),
          arm('M66 70 Q69 90 62 96', 'M62 96 L40 94', [39, 94], 'r'),
        ]
      case 'strap':
        return [
          arm('M34 70 Q27 80 31 88', 'M31 88 L39 80', [40, 79], 'l'),
          arm('M66 70 Q73 80 69 88', 'M69 88 L61 80', [60, 79], 'r'),
        ]
      default:
        return [
          arm('M34 70 Q29 84 30 94', 'M30 92 L31 105', [31, 106], 'l'),
          arm('M66 70 Q71 84 70 94', 'M70 92 L69 105', [69, 106], 'r'),
        ]
    }
  })()

  /* ---------- hair layers ---------- */
  const hc = look.hairColor
  const hairBack = (() => {
    if (look.tudung) return null
    switch (look.hair) {
      case 'long': return <path d="M29 34 Q27 14 50 13 Q73 14 71 34 L74 80 Q50 86 26 80 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'bob': return <path d="M28 32 Q28 12 50 12 Q72 12 72 32 L72 58 Q50 64 28 58 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'ponytail': return <path d="M66 24 Q86 22 82 50 Q80 70 74 78 Q76 56 68 42 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'buns': return (
        <g fill={hc} stroke={INK} strokeWidth={SW}>
          <circle cx="33" cy="14" r="8" />
          <circle cx="67" cy="14" r="8" />
        </g>
      )
      default: return null
    }
  })()

  const hairFront = (() => {
    if (look.tudung) return null
    switch (look.hair) {
      case 'crop': return <path d="M31 38 Q29 14 50 14 Q71 14 69 38 Q67 28 50 26 Q33 28 31 38 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'side': return <path d="M31 38 Q28 13 52 13 Q72 14 69 38 Q66 27 56 25 Q44 31 35 27 Q32 30 31 38 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'quiff': return <path d="M31 38 Q27 16 44 11 Q60 6 68 16 Q72 24 69 38 Q66 26 56 24 Q42 26 34 28 Q32 30 31 38 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'spiky': return <path d="M30 38 L28 22 L36 24 L36 10 L45 18 L50 6 L56 18 L65 10 L65 24 L72 22 L70 38 Q66 28 50 26 Q34 28 30 38 Z" fill={hc} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      case 'curly': return (
        <g fill={hc} stroke={INK} strokeWidth={SW}>
          <circle cx="33" cy="30" r="7" /><circle cx="36" cy="20" r="8" /><circle cx="47" cy="15" r="9" />
          <circle cx="59" cy="15" r="9" /><circle cx="67" cy="22" r="8" /><circle cx="68" cy="32" r="6" />
          <path d="M34 32 Q50 20 66 32 Q64 24 50 22 Q36 24 34 32 Z" stroke="none" />
        </g>
      )
      case 'long': return <path d="M30 40 Q28 14 50 13 Q72 14 70 40 Q64 26 52 24 Q38 26 30 40 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'bob': return <path d="M29 40 Q27 13 50 12 Q73 13 71 40 Q66 27 50 27 Q34 27 29 40 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'ponytail': return <path d="M30 40 Q28 14 50 13 Q72 14 70 38 Q64 26 52 25 Q40 28 30 40 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      case 'buns': return <path d="M30 38 Q29 14 50 14 Q71 14 70 38 Q66 27 50 26 Q34 27 30 38 Z" fill={hc} stroke={INK} strokeWidth={SW} />
      default: return null
    }
  })()

  /* ---------- face ---------- */
  const face = mood === 'excited' ? 'grin' : mood === 'worried' ? 'calm' : look.face
  const eyeY = 41
  const eye = (cx: number) => {
    if (mood === 'excited' || face === 'bright' && mood === 'default')
      return (
        <g key={cx}>
          <ellipse cx={cx} cy={eyeY} rx="2.6" ry="3.2" fill={INK} />
          <circle cx={cx + 0.9} cy={eyeY - 1.1} r="0.9" fill="#fff" />
        </g>
      )
    if (face === 'sleepy') return <path key={cx} d={`M${cx - 3} ${eyeY} Q${cx} ${eyeY + 2.4} ${cx + 3} ${eyeY}`} stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
    if (face === 'smile' || face === 'grin') return <path key={cx} d={`M${cx - 3} ${eyeY + 1} Q${cx} ${eyeY - 3.4} ${cx + 3} ${eyeY + 1}`} stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={eyeY} rx="2.3" ry="2.9" fill={INK} />
        <circle cx={cx + 0.8} cy={eyeY - 1} r="0.8" fill="#fff" />
      </g>
    )
  }
  const brows = (() => {
    const worried = mood === 'worried'
    const y = 34
    return (
      <g stroke={look.tudung ? '#4A3A33' : shade(look.hairColor, 0.05)} strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d={worried ? `M36 ${y + 1.6} L45 ${y - 1}` : face === 'smirk' ? `M36 ${y} L45 ${y + 1.4}` : `M36 ${y + 0.6} Q41 ${y - 1.8} 45 ${y + 0.6}`} />
        <path d={worried ? `M64 ${y + 1.6} L55 ${y - 1}` : face === 'smirk' ? `M55 ${y - 1.4} Q60 ${y - 2.4} 64 ${y - 0.2}` : `M55 ${y + 0.6} Q59 ${y - 1.8} 64 ${y + 0.6}`} />
      </g>
    )
  })()
  const mouth = (() => {
    if (mood === 'worried') return <path d="M45 53 Q50 49.6 55 53" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
    switch (face) {
      case 'grin': return (
        <g>
          <path d="M43 49.5 Q50 58.5 57 49.5 Z" fill="#7A2E4A" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M44.5 50.2 Q50 52.6 55.5 50.2" stroke="#fff" strokeWidth="1.6" fill="none" />
        </g>
      )
      case 'smirk': return <path d="M44.5 52 Q51 54.5 56.5 49.6" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      case 'calm': return <path d="M45 52 Q50 54 55 52" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      case 'sleepy': return <ellipse cx="50" cy="52.4" rx="2.4" ry="1.7" fill="#9A4A5E" stroke={INK} strokeWidth="1" />
      case 'bright': return <path d="M43.6 49.6 Q50 57 56.4 49.6" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      default: return <path d="M44 50 Q50 55.6 56 50" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
    }
  })()

  /* ---------- accessories ---------- */
  const glasses = look.glasses && (
    <g fill="rgba(255,255,255,.28)" stroke={INK} strokeWidth="1.4">
      {look.glasses === 'round' ? (<><circle cx="41" cy="41" r="6" /><circle cx="59" cy="41" r="6" /></>) : (<><rect x="34.5" y="35.5" width="13" height="10" rx="2.4" /><rect x="52.5" y="35.5" width="13" height="10" rx="2.4" /></>)}
      <path d="M47 41 L53 41" fill="none" />
    </g>
  )
  const headphones = look.accessory === 'headphones' && (
    <g>
      <path d="M30 40 Q29 10 50 10 Q71 10 70 40" fill="none" stroke={look.accent} strokeWidth="3.2" strokeLinecap="round" />
      <rect x="26" y="36" width="8" height="13" rx="4" fill={look.accent} stroke={INK} strokeWidth={SW} />
      <rect x="66" y="36" width="8" height="13" rx="4" fill={look.accent} stroke={INK} strokeWidth={SW} />
    </g>
  )
  const earbuds = look.accessory === 'earbuds' && (
    <g>
      <circle cx="31.4" cy="44" r="1.9" fill="#fff" stroke={INK} strokeWidth=".9" />
      <path d="M31.4 46 Q30 58 40 64" stroke="#fff" strokeWidth="1" fill="none" />
    </g>
  )
  const clip = look.accessory === 'clip' && (
    <g stroke={INK} strokeWidth="1">
      <rect x="58" y="17" width="9" height="4.2" rx="2" fill={look.accent} transform="rotate(-18 62 19)" />
    </g>
  )
  const lanyard = look.accessory === 'lanyard' && (
    <g>
      <path d="M43 62 L49 90 M57 62 L51 90" stroke={look.accent} strokeWidth="2.4" fill="none" />
      <rect x="44.6" y="88" width="10.8" height="13" rx="2" fill="#fff" stroke={INK} strokeWidth="1.1" />
      <rect x="46.6" y="90.4" width="6.8" height="4.6" rx="1" fill={look.accent} />
    </g>
  )
  const band = look.accessory === 'band' && (
    <rect x="26.6" y="95" width="8.4" height="3.4" rx="1.6" fill={look.accent} stroke={INK} strokeWidth=".8" />
  )

  /* ---------- tudung (white school hijab) ---------- */
  const tudung = look.tudung && (
    <path
      fillRule="evenodd"
      fill={look.tudung}
      stroke={INK}
      strokeWidth={SW}
      d="M24 40 Q24 10 50 10 Q76 10 76 40 Q77 62 80 78 Q50 90 20 78 Q23 62 24 40 Z
         M33.2 40 Q33.2 22 50 22 Q66.8 22 66.8 40 Q66.8 58 50 58.6 Q33.2 58 33.2 40 Z"
    />
  )

  /* ---------- lower body ---------- */
  const legs = (() => {
    if (look.outfit === 'boy') {
      return (
        <g>
          <path d="M35 104 L49 104 L48 150 L37 150 Z" fill={look.bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M51 104 L65 104 L63 150 L52 150 Z" fill={look.bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M49 106 L51 106 L51.5 150 L48.5 150 Z" fill={bottomDark} opacity=".55" />
        </g>
      )
    }
    return (
      <g>
        <rect x="39" y="124" width="7" height="28" rx="3" fill={look.skin} stroke={INK} strokeWidth="1.2" />
        <rect x="54" y="124" width="7" height="28" rx="3" fill={look.skin} stroke={INK} strokeWidth="1.2" />
        <rect x="39" y="140" width="7" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="1" />
        <rect x="54" y="140" width="7" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="1" />
        <path d="M33 100 L67 100 L72 130 Q50 136 28 130 Z" fill={look.bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M44 104 L43 130 M50 104 L50 132 M56 104 L57 130" stroke={bottomDark} strokeWidth="1" opacity=".5" />
      </g>
    )
  })()
  const shoes = (
    <g fill={look.shoes} stroke={INK} strokeWidth={SW}>
      <path d="M34 150 L49 150 L51 158 Q51 162 46 162 L36 162 Q32 161 34 150 Z" />
      <path d="M51 150 L66 150 Q68 161 64 162 L54 162 Q49 162 49 158 Z" />
      <path d="M35 159 L50 159 M50 159 L65 159" stroke={INK} strokeOpacity=".3" strokeWidth="1.2" />
    </g>
  )

  /* ---------- torso ---------- */
  const torso = (
    <g>
      <path d="M33 70 Q33 61 42 60 L58 60 Q67 61 67 70 L66 108 Q50 113 34 108 Z" fill={`url(#${shirtG})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {isGirl && look.outfit === 'girl-pinafore' && (
        <path d="M37 80 Q50 84 63 80 L66 108 Q50 113 34 108 Z" fill={look.bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      )}
      {look.outfit === 'girl-skirt' && (
        <path d="M34 98 Q50 103 66 98 L66 108 Q50 113 34 108 Z" fill={look.bottom} stroke={INK} strokeWidth="1.2" />
      )}
      {/* collar + tie */}
      <path d="M42 60 L50 71 L45 73 Z" fill="#fff" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M58 60 L50 71 L55 73 Z" fill="#fff" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      {look.tie && <path d="M48.6 71 L51.4 71 L53 88 L50 92 L47 88 Z" fill={look.tie} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />}
      {/* school badge */}
      <rect x="55" y="76" width="6" height="7" rx="1.6" fill="#FFD16F" stroke={INK} strokeWidth=".9" />
    </g>
  )

  const bagBack = (
    <g>
      <rect x="25" y="64" width="50" height="46" rx="9" fill={look.bag} stroke={INK} strokeWidth={SW} />
      <rect x="25" y="64" width="50" height="9" rx="4.5" fill={bagDark} opacity=".35" />
    </g>
  )
  const straps = (
    <g stroke={bagDark} strokeWidth="4.2" strokeLinecap="round" fill="none">
      <path d="M39 62 Q38 82 38 104" />
      <path d="M61 62 Q62 82 62 104" />
    </g>
  )

  return (
    <svg
      viewBox={viewBox}
      width={w}
      height={h}
      className={className}
      role="img"
      aria-label={look.name}
      focusable="false"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={skinG} cx="42%" cy="34%" r="75%">
          <stop offset="0%" stopColor={skinLight} />
          <stop offset="55%" stopColor={look.skin} />
          <stop offset="100%" stopColor={skinDark} />
        </radialGradient>
        <linearGradient id={shirtG} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCD8F0" />
        </linearGradient>
      </defs>

      {view === 'full' && <ellipse cx="50" cy="163" rx="26" ry="4.2" fill={INK} opacity=".16" />}
      {bagBack}
      {view === 'full' && legs}
      {view === 'full' && shoes}
      {torso}
      {straps}
      {lanyard}
      {arms}
      {band}

      {/* neck */}
      <path d="M44 52 L56 52 L57 64 Q50 68 43 64 Z" fill={skinDark} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />

      <g transform="translate(50 60) scale(.86) translate(-50 -60)">
      {hairBack}
      {/* ears */}
      {!look.tudung && (
        <g fill={look.skin} stroke={INK} strokeWidth="1.2">
          <ellipse cx="31.6" cy="42" rx="3" ry="4.2" />
          <ellipse cx="68.4" cy="42" rx="3" ry="4.2" />
        </g>
      )}
      {/* head */}
      <path
        d="M32 38 Q32 18 50 18 Q68 18 68 38 Q68 52 61 57 Q50 63 39 57 Q32 52 32 38 Z"
        fill={`url(#${skinG})`}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {tudung}
      {/* cheeks */}
      <ellipse cx="38" cy="49" rx="3.6" ry="2.2" fill="#F29BB8" opacity=".2" />
      <ellipse cx="62" cy="49" rx="3.6" ry="2.2" fill="#F29BB8" opacity=".2" />
      {brows}
      {eye(41)}
      {eye(59)}
      {/* nose */}
      <path d="M49 44.6 Q50.6 47 52 45" stroke={skinDark} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {mouth}
      {glasses}
      {hairFront}
      {hairFront && (
        <path d="M38 19 Q50 14 62 19" stroke={hairHi} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".55" />
      )}
      {clip}
      {headphones}
      {earbuds}
      </g>
    </svg>
  )
}
