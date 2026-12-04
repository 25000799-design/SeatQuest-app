/* Small decorative doodles: a flower, a star, and a sparkle.
   Each is a tiny SVG you can sprinkle anywhere on a page. */

interface DoodleProps {
  size?: number
  color?: string
  className?: string
  style?: React.CSSProperties
}

export function Flower({ size = 40, color = '#ff7fa8', className, style }: DoodleProps) {
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} className={className} style={style} aria-hidden="true">
      <g stroke="#33302e" strokeWidth="2.5">
        <circle cx="30" cy="12" r="9" fill={color} />
        <circle cx="45" cy="23" r="9" fill={color} />
        <circle cx="39" cy="40" r="9" fill={color} />
        <circle cx="21" cy="40" r="9" fill={color} />
        <circle cx="15" cy="23" r="9" fill={color} />
      </g>
      <circle cx="30" cy="27" r="7" fill="#ffcf5c" stroke="#33302e" strokeWidth="2.5" />
    </svg>
  )
}

export function Star({ size = 34, color = '#ffcf5c', className, style }: DoodleProps) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path
        d="M20 2 L24.5 14 L37 15.5 L27.8 24 L30.5 36 L20 29.5 L9.5 36 L12.2 24 L3 15.5 L15.5 14 Z"
        fill={color}
        stroke="#33302e"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Sparkle({ size = 24, color = '#4cc5e0', className, style }: DoodleProps) {
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path
        d="M15 2 C16 10 18 12 26 15 C18 18 16 20 15 28 C14 20 12 18 4 15 C12 12 14 10 15 2 Z"
        fill={color}
        stroke="#33302e"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* A round cartoon character (one of the bus riders).
   `mood` changes the face: happy, excited, or sad. */
interface CharacterProps {
  size?: number
  color?: string
  mood?: 'happy' | 'excited' | 'sad'
  className?: string
  style?: React.CSSProperties
}

export function Character({ size = 60, color = '#ff7fa8', mood = 'happy', className, style }: CharacterProps) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className={className} style={style} aria-hidden="true">
      <circle cx="40" cy="40" r="32" fill={color} stroke="#33302e" strokeWidth="4" />
      {/* eyes */}
      {mood === 'excited' ? (
        <>
          <path d="M28 34 q4 -6 8 0" fill="none" stroke="#33302e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M44 34 q4 -6 8 0" fill="none" stroke="#33302e" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="32" cy="36" r="3.5" fill="#33302e" />
          <circle cx="48" cy="36" r="3.5" fill="#33302e" />
        </>
      )}
      {/* mouth */}
      {mood === 'sad' ? (
        <path d="M32 52 q8 -7 16 0" fill="none" stroke="#33302e" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M31 48 q9 9 18 0" fill="none" stroke="#33302e" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {/* cheeks */}
      <circle cx="24" cy="44" r="4" fill="#ffd3e2" opacity="0.9" />
      <circle cx="56" cy="44" r="4" fill="#ffd3e2" opacity="0.9" />
    </svg>
  )
}
