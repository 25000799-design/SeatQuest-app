/* BusScene — the bus with its 5 seats, waiting characters,
   and progress counters. Purely visual: all rules live in
   busLogic.ts. */
import { waitingCharacters } from '../../data/mockData'
import BusIllustration from '../illustrations/BusIllustration'
import { Character } from '../illustrations/Doodles'
import './GameCards.css'

interface BusSceneProps {
  seats: (string | null)[]
  waiting: string[]
  hasOpportunity: boolean
}

export default function BusScene({ seats, waiting, hasOpportunity }: BusSceneProps) {
  const filled = seats.filter((s) => s !== null).length

  return (
    <aside className="bus-stop">
      <div className="bus-stop-road" aria-hidden="true" />
      <div className="bus-stop-bus">
        <BusIllustration size={260} />
      </div>

      {/* seat indicators: one blob per seat, filled or empty */}
      <div className="seat-row" aria-label={`${filled} of ${seats.length} seats filled`}>
        {seats.map((characterId, index) => {
          const occupant = waitingCharacters.find((c) => c.id === characterId)
          return (
            <div key={index} className={`seat-blob ${characterId ? 'occupied' : 'empty'}`}>
              {occupant ? (
                <Character size={40} color={occupant.color} mood="excited" />
              ) : (
                <span className="seat-empty-icon" aria-hidden="true">🪑</span>
              )}
              <span className="seat-label">{occupant ? occupant.name : `Seat ${index + 1}`}</span>
            </div>
          )
        })}
      </div>

      {/* progress counters */}
      <p className="bus-counters">
        <span className="counter-pill counter-filled">🚌 {filled}/{seats.length} seats</span>
        <span className="counter-pill counter-waiting">👋 {waiting.length} waiting</span>
        {hasOpportunity && (
          <span className="counter-pill counter-ticket">🎟️ Boarding pass ready!</span>
        )}
      </p>

      {/* characters still outside the bus */}
      <p className="bus-stop-label">Waiting at the stop</p>
      <div className="waiting-row">
        {waiting.map((characterId) => {
          const character = waitingCharacters.find((c) => c.id === characterId)
          if (!character) return null
          return (
            <div key={characterId} className="waiting-char">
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
