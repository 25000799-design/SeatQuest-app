/* RequestCard — the boarding result banner. Shows the outcome for
   the rider who just answered: boarded into their preferred seat,
   or left behind after 3 failed attempts. */
import { waitingCharacters } from '../../data/mockData'
import { Character } from '../illustrations/Doodles'
import type { GuessFeedback } from '../../game/types'
import './GameCards.css'

interface RequestCardProps {
  feedback: GuessFeedback
  onDismiss: () => void
}

export default function RequestCard({ feedback, onDismiss }: RequestCardProps) {
  const character = waitingCharacters.find((c) => c.id === feedback.characterId)
  if (!character) return null

  return (
    <section className="sticker preference-card tilt-left">
      <h3 className="preference-title">Boarding result 🎟️</h3>

      <div className="preference-character">
        <Character
          size={72}
          color={character.color}
          mood={feedback.boarded ? 'excited' : 'sad'}
        />
        <span className="preference-name">{character.name}</span>
      </div>

      <div className={`quiz-feedback ${feedback.boarded ? 'good' : 'oops'}`}>
        {feedback.boarded ? (
          <p>
            🎉 <strong>{character.name}</strong> answered correctly, boards the bus and
            takes the <strong>{feedback.preferredSeat}</strong>!
          </p>
        ) : (
          <p>
            ❌ <strong>{character.name}</strong> couldn't answer in 3 attempts and stays
            at the stop. The bus can't take off without everyone — try a new session!
          </p>
        )}
        <button type="button" className="btn btn-green btn-sm" onClick={onDismiss}>
          Continue →
        </button>
      </div>
    </section>
  )
}
