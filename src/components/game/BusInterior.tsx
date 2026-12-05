/* BusInterior — clickable top-down bus interior with 16 varied
   seats. The player picks a seat here during the seat-pick phase.
   The layout is fully labelled: FRONT/BACK, window/aisle seats,
   the central aisle and the entrance door. All empty seats look
   identical — no hints about which seat fits a request.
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
  lastBoardedSeat: string | null
  onSelectSeat: (seatId: string) => void
}

export default function BusInterior({
  bus,
  characters,
  seatPickActive,
  selection,
  lastBoardedSeat,
  onSelectSeat,
}: BusInteriorProps) {
  return (
    <div className={`bus-interior ${seatPickActive ? 'picking' : ''}`}>
      <div className="bus-shell">
        {/* ---------- FRONT label + driver cabin + door + legend ---------- */}
        <div className="bus-zone-label zone-front">⬅ FRONT</div>
        <div className="bus-front-cabin">
          <span className="bus-driver-wheel" aria-hidden="true">🛞</span>
          <span className="bus-driver-label">Driver</span>
          <span className="seat-legend">
            <span className="legend-chip legend-window">W = window seat</span>
            <span className="legend-chip legend-aisle">A = aisle seat</span>
          </span>
          <span className="bus-door-badge" title="Entrance / exit door">🚪 Door</span>
        </div>

        {/* ---------- side labels: window edges + aisle ---------- */}
        <div className="bus-seat-grid" data-testid="bus-grid">
          {/* LEFT window strip */}
          <div className="bus-edge-label edge-left" style={{ gridRow: '1 / 4', gridColumn: '1' }}>
            🪟 WINDOW
          </div>
          {/* RIGHT window strip */}
          <div className="bus-edge-label edge-right" style={{ gridRow: '1 / 4', gridColumn: '15' }}>
            WINDOW 🪟
          </div>

          {BUS_SEATS.map((seat: BusSeat) => {
            const occupantId = bus[seat.id]
            const occ = occupantId ? characters[occupantId] : null
            const isFree = !occupantId
            const clickable = seatPickActive && isFree
            const classes = [
              'bus-seat',
              `orient-${seat.orientation}`,
              `kind-${seat.kind}`,
              occ ? 'occupied' : 'empty',
              clickable ? 'clickable' : '',
              selection === seat.id ? 'selected' : '',
              lastBoardedSeat === seat.id ? 'just-boarded' : '',
            ].filter(Boolean).join(' ')

            return (
              <button
                key={seat.id}
                type="button"
                className={classes}
                style={{ gridRow: seat.row + 1, gridColumn: seat.col + 2 }}
                disabled={!clickable}
                onClick={() => clickable && onSelectSeat(seat.id)}
                aria-label={`Seat ${seat.id}${occ ? ` — ${occ.name}` : ' — empty'}${seat.isWindow ? ', window' : ''}${seat.isAisle ? ', aisle' : ''}${seat.isFront ? ', front' : ''}${seat.isBack ? ', back' : ''}`}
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
                    <span className={`bus-seat-tag ${seat.isWindow ? 'tag-window' : 'tag-aisle'}`}>
                      {seat.isWindow ? 'W' : 'A'}
                    </span>
                    <span className="bus-seat-id">{seat.id}</span>
                  </>
                )}
              </button>
            )
          })}

          {/* the wide central AISLE strip between the bench rows */}
          <div className="bus-aisle" style={{ gridRow: '1 / 4', gridColumn: '3 / 15' }} aria-hidden="true">
            <span className="bus-aisle-label">⬆ FRONT&ensp;·&ensp;AISLE&ensp;·&ensp;BACK ⬇</span>
          </div>
        </div>

        {/* ---------- BACK label ---------- */}
        <div className="bus-zone-label zone-back">BACK ➡</div>
      </div>

      {seatPickActive && (
        <p className="bus-pick-hint">👆 Click an empty seat that matches the request, then confirm.</p>
      )}
    </div>
  )
}
