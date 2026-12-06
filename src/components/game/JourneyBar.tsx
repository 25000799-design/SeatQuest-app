/* JourneyBar — the top strip: SeatQuest title, current stage, the
   journey route (one stop per student) and the boarding count. */
interface Props {
  boarded: number
  total: number
  subjectName: string
  difficulty: string
}

const BusIcon = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="4" width="17" height="13" rx="3" /><path d="M3.5 11h17M7 17v2.5M17 17v2.5" /><circle cx="8" cy="14" r=".6" fill="currentColor" /><circle cx="16" cy="14" r=".6" fill="currentColor" />
  </svg>
)

export default function JourneyBar({ boarded, total, subjectName, difficulty }: Props) {
  const stage = Math.min(boarded + 1, total)
  const pct = (boarded / total) * 100
  return (
    <header className="sq-topbar">
      <div className="sq-brand">
        <span className="sq-brand-bus" aria-hidden="true"><BusIcon /></span>
        <div>
          <h1 className="sq-brand-title">SeatQuest</h1>
          <p className="sq-brand-sub">{subjectName} · {difficulty}</p>
        </div>
      </div>

      <div className="sq-journey" aria-label={`Journey progress: ${boarded} of ${total} students boarded`}>
        <p className="sq-journey-stage">Stage {stage} of {total}</p>
        <div className="sq-route">
          <span className="sq-route-line" aria-hidden="true" />
          <span className="sq-route-fill" style={{ width: `${pct}%` }} aria-hidden="true" />
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={`sq-stop ${i < boarded ? 'done' : ''} ${i === boarded ? 'next' : ''}`}
              style={{ left: `${(i / (total - 1)) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <span className="sq-route-bus" style={{ left: `${(Math.min(boarded, total - 1) / (total - 1)) * 100}%` }} aria-hidden="true"><BusIcon /></span>
        </div>
      </div>

      <div className="sq-boarded-pill" aria-live="polite">
        <span>Boarded</span>
        <strong>{boarded}/{total}</strong>
      </div>
    </header>
  )
}
