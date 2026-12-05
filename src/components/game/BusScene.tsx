/* BusScene — the bus with its 10 seats, waiting characters,
   and boarding progress. Purely visual: all rules live in
   busLogic.ts. Seats pulse when a character just boarded. */
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character } from '../illustrations/Doodles'
import './GameCards.css'

interface BusSceneProps {
  seats: (string | null)[]
  waiting: string[]
  preferences: Record<string, string>
  hasRider: boolean
  justBoarded?: string | null
}

export default function BusScene({
  seats,
  waiting,
  preferences,
  hasRider,
  justBoarded,
}: BusSceneProps) {
  const filled = seats.filter((s) => s !== null).length

  return (
    <aside className="bus-stop">
      <div className="bus-stop-road" aria-hidden="true" />
      <div
        className={`bus-stop-bus ${filled === seats.length ? 'bus-full' : ''}`}
        aria-hidden="true"
      >
        <BusIllustration size={260} />
      </div>

      {/* seat indicators: one blob per seat, filled or empty */}
      <div className="seat-row" aria-label={`${filled} of ${seats.length} seats filled`}>
        {seats.map((characterId, index) => {
          const occupant = waitingCharacters.find((c) => c.id === characterId)
          const justBoardedHere = characterId !== null && characterId === justBoarded
          return (
            <div
              key={index}
              className={`seat-blob ${characterId ? 'occupied' : 'empty'} ${justBoardedHere ? 'just-boarded' : ''}`}
            >
              {occupant ? (
                <Character size={40} color={occupant.color} mood="excited" />
              ) : (
                <span className="seat-empty-icon" aria-hidden="true">🪑</span>
              )}
              <span className="seat-label">
                {occupant ? occupant.name : `Seat ${index + 1}`}
              </span>
            </div>
          )
        })}
      </div>

      {/* boarding progress bar */}
      <div className="boarding-progress" aria-label={`Boarding progress ${filled} of ${seats.length}`}>
        <div className="boarding-progress-fill" style={{ width: `${(filled / seats.length) * 100}%` }} />
        <span className="boarding-progress-label">{filled}/{seats.length} boarded</span>
      </div>

      {/* progress counters */}
      <p className="bus-counters">
        <span className="counter-pill counter-filled">🚌 {filled}/{seats.length} seated</span>
        <span className="counter-pill counter-waiting">👋 {waiting.length} waiting</span>
        {hasRider && (
          <span className="counter-pill counter-ticket">🎟️ Rider answering!</span>
        )}
        {filled === seats.length && (
          <span className="counter-pill counter-ticket">✨ Ready to depart!</span>
        )}
      </p>

      {/* characters still outside the bus */}
      <p className="bus-stop-label">Waiting at the stop</p>
      <div className="waiting-row">
        {waiting.map((characterId) => {
          const character = waitingCharacters.find((c) => c.id === characterId)
          if (!character) return null
          return (
            <div key={characterId} className="waiting-char" title={preferences[characterId]}>
              <Character size={54} color={character.color} mood="happy" />
              <span className="waiting-name">{character.name}</span>
            </div>
          )
        })}
      </div>
      {waiting.length === 0 && (
        <p className="bus-stop-note">Everyone has boarded! 🎉</p>
      )}
    </aside>
  )
}
