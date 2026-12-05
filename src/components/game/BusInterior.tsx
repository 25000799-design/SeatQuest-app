/* BusInterior — clickable top-down bus interior with 16 varied
   seats. The player picks a seat here during the seat-pick phase.
   Purely visual + selection callback: rules live in usePuzzleGame. */
import type { BusSeat } from '../../game/seatMap'
import { BUS_SEATS } from '../../game/seatMap'
import { Character } from '../illustrations/Doodles'
import './GameCards.css'

interface BusInteriorProps {
  bus: Record<string, string | null>       // seatId → passengerId
  characters: Record<string, { name: string; color: string; emoji: string }>
  seatPickActive: boolean
  selection: string | null
  validSeats: string[] | null              // highlighted when picking
  lastBoardedSeat: string | null
  onSelectSeat: (seatId: string) => void
}

export default function BusInterior({
  bus,
  characters,
  seatPickActive,
  selection,
  validSeats,
  lastBoardedSeat,
  onSelectSeat,
}: BusInteriorProps) {
  return (
    <div className={`bus-interior ${seatPickActive ? 'picking' : ''}`}>
      <div className="bus-shell">
        {/* driver cabin */}
        <div className="bus-front-cabin">
          <span className="bus-driver-wheel" aria-hidden="true">🛞</span>
          <span className="bus-driver-label">Driver</span>
          <span className="bus-door" aria-hidden="true">🚪</span>
        </div>

        {/* seat grid: rows of seats around a central aisle */}
        <div className="bus-seat-grid">
          {BUS_SEATS.map((seat: BusSeat) => {
            const occupantId = bus[seat.id]
            const occ = occupantId ? characters[occupantId] : null
            const isFree = !occupantId
            const clickable = seatPickActive && isFree
            const isValid = validSeats?.includes(seat.id) ?? false
            const classes = [
              'bus-seat',
              `orient-${seat.orientation}`,
              `kind-${seat.kind}`,
              occ ? 'occupied' : 'empty',
              clickable ? 'clickable' : '',
              selection === seat.id ? 'selected' : '',
              isValid && seatPickActive ? 'valid-hint' : '',
              lastBoardedSeat === seat.id ? 'just-boarded' : '',
            ].filter(Boolean).join(' ')

            return (
              <button
                key={seat.id}
                type="button"
                className={classes}
                style={{ gridRow: seat.row + 1, gridColumn: seat.col + 1 }}
                disabled={!clickable}
                onClick={() => clickable && onSelectSeat(seat.id)}
                aria-label={`Seat ${seat.id}${occ ? ` — ${occ.name}` : ' — empty'}${seat.isWindow ? ', window' : ''}${seat.isFront ? ', front' : ''}${seat.isBack ? ', back' : ''}`}
                title={
                  occ
                    ? `${occ.name} (seated)`
                    : `Seat ${seat.id}${seat.isWindow ? ' · window' : ''}${seat.isAisle ? ' · aisle' : ''}${seat.isFront ? ' · front' : ''}${seat.isBack ? ' · back' : ''}`
                }
              >
                {occ ? (
                  <span className="bus-seat-occ">
                    <Character size={30} color={occ.color} mood="excited" />
                    <span className="bus-seat-name">{occ.name}</span>
                  </span>
                ) : (
                  <>
                    <span className="bus-seat-icon" aria-hidden="true">💺</span>
                    <span className="bus-seat-id">{seat.id}</span>
                  </>
                )}
              </button>
            )
          })}

          {/* the aisle strip rendered between the two bench rows */}
          <div className="bus-aisle" style={{ gridRow: '2', gridColumn: '2 / 15' }} aria-hidden="true" />
        </div>

        {/* rear */}
        <div className="bus-rear" aria-hidden="true">🛋️ back</div>
      </div>

      {seatPickActive && (
        <p className="bus-pick-hint">👆 Click an empty seat that matches the request, then confirm.</p>
      )}
    </div>
  )
}
