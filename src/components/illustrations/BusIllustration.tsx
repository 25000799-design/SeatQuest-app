/* Cute cartoon school bus, drawn as SVG code.
   Props: size (width in px) and a className for layout tweaks. */
interface BusIllustrationProps {
  size?: number
  className?: string
}

export default function BusIllustration({ size = 320, className }: BusIllustrationProps) {
  return (
    <svg
      viewBox="0 0 340 220"
      width={size}
      height={(size / 340) * 220}
      className={className}
      role="img"
      aria-label="Cartoon school bus"
    >
      {/* motion lines behind the bus */}
      <g stroke="#33302e" strokeWidth="5" strokeLinecap="round" opacity="0.35">
        <line x1="8" y1="70" x2="46" y2="70" />
        <line x1="4" y1="110" x2="34" y2="110" />
        <line x1="8" y1="150" x2="46" y2="150" />
      </g>

      {/* bus body */}
      <rect x="60" y="30" width="250" height="130" rx="22" fill="#ffcf5c" stroke="#33302e" strokeWidth="5" />
      {/* front bumper */}
      <rect x="288" y="80" width="34" height="52" rx="10" fill="#ff7fa8" stroke="#33302e" strokeWidth="5" />

      {/* roof stripe + hearts */}
      <rect x="60" y="52" width="250" height="12" fill="#ff7fa8" opacity="0.8" />
      <circle cx="90" cy="100" r="7" fill="#fffaf2" stroke="#33302e" strokeWidth="3" />
      <circle cx="250" cy="100" r="7" fill="#fffaf2" stroke="#33302e" strokeWidth="3" />

      {/* windows with happy riders */}
      <rect x="80" y="72" width="46" height="40" rx="8" fill="#d2eef7" stroke="#33302e" strokeWidth="4" />
      <rect x="134" y="72" width="46" height="40" rx="8" fill="#d2eef7" stroke="#33302e" strokeWidth="4" />
      <rect x="188" y="72" width="46" height="40" rx="8" fill="#d2eef7" stroke="#33302e" strokeWidth="4" />
      {/* little faces in the windows */}
      <circle cx="103" cy="92" r="8" fill="#ffd3e2" stroke="#33302e" strokeWidth="2.5" />
      <circle cx="157" cy="92" r="8" fill="#dcefd8" stroke="#33302e" strokeWidth="2.5" />
      <circle cx="211" cy="92" r="8" fill="#ffefc7" stroke="#33302e" strokeWidth="2.5" />
      <circle cx="100" cy="90" r="1.6" fill="#33302e" />
      <circle cx="106" cy="90" r="1.6" fill="#33302e" />
      <circle cx="154" cy="90" r="1.6" fill="#33302e" />
      <circle cx="160" cy="90" r="1.6" fill="#33302e" />
      <circle cx="208" cy="90" r="1.6" fill="#33302e" />
      <circle cx="214" cy="90" r="1.6" fill="#33302e" />

      {/* door */}
      <rect x="244" y="70" width="36" height="70" rx="6" fill="#4cc5e0" stroke="#33302e" strokeWidth="4" />

      {/* headlights */}
      <circle cx="292" cy="145" r="8" fill="#fffaf2" stroke="#33302e" strokeWidth="4" />

      {/* wheels */}
      <circle cx="110" cy="165" r="26" fill="#33302e" />
      <circle cx="110" cy="165" r="11" fill="#fffaf2" />
      <circle cx="245" cy="165" r="26" fill="#33302e" />
      <circle cx="245" cy="165" r="11" fill="#fffaf2" />

      {/* "SEATQUEST" sign on the side */}
      <rect x="120" y="126" width="112" height="22" rx="8" fill="#fffaf2" stroke="#33302e" strokeWidth="3" />
      <text
        x="176"
        y="142"
        textAnchor="middle"
        fontFamily="Nunito, sans-serif"
        fontSize="13"
        fontWeight="900"
        fill="#ff6f61"
      >
        SEATQUEST
      </text>
    </svg>
  )
}
