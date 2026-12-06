/* ControlsCard — bottom-right: the confirm button, what is currently
   selected, and the boarding progress. Styled like the notebook page
   in the reference. */
import { seatById } from '../../game/seatMap'

interface Props {
  seatPickActive: boolean
  selection: string | null
  lastAnswer: string | null
  boarded: number
  total: number
  waiting: number
  correct: number
  wrongAttempts: number
  onConfirm: () => void
}

export default function ControlsCard({
  seatPickActive, selection, lastAnswer, boarded, total, waiting, correct, wrongAttempts, onConfirm,
}: Props) {
  const seat = selection ? seatById(selection) : null
  const seatText = seat
    ? `${seat.id} · ${seat.isWindow ? 'window' : 'aisle'} · ${seat.isFront ? 'front' : seat.isBack ? 'back' : 'middle'}`
    : null

  return (
    <aside className="sq-controls" aria-label="Game controls">
      <span className="sq-controls-rings" aria-hidden="true" />
      <button
        type="button"
        className="sq-confirm"
        disabled={!seatPickActive || !selection}
        onClick={onConfirm}
      >
        {seat ? `Confirm seat ${seat.id}` : 'Confirm'}
      </button>

      <p className="sq-selected">
        <span>{seatPickActive ? 'Selected seat' : 'Last answer'}</span>
        <strong>
          {seatPickActive
            ? (seatText ?? 'Tap a seat on the bus')
            : (lastAnswer ?? '—')}
        </strong>
      </p>

      <div className="sq-progress" aria-label={`${boarded} of ${total} boarded`}>
        <span className="sq-progress-fill" style={{ width: `${(boarded / total) * 100}%` }} />
        <span className="sq-progress-text">{boarded}/{total} boarded</span>
      </div>

      <dl className="sq-mini-stats">
        <div><dt>Queue</dt><dd>{waiting}</dd></div>
        <div><dt>Correct</dt><dd>{correct}</dd></div>
        <div><dt>Misses</dt><dd>{wrongAttempts}</dd></div>
      </dl>
      <p className="sq-legend"><b className="w">W</b> window seat <b className="a">A</b> aisle seat</p>
    </aside>
  )
}
