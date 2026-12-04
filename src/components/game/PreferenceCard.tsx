/* PreferenceCard — the boarding mini-game.
   One waiting character, two preference choices, one guess.
   A wrong guess consumes the opportunity (no instant retry). */
import { waitingCharacters } from '../../data/mockData'
import { Character } from '../illustrations/Doodles'
import type { BoardingChoice, GuessFeedback } from '../../game/types'
import './GameCards.css'

interface PreferenceCardProps {
  active: BoardingChoice
  feedback: GuessFeedback | null
  feedbackPending: boolean
  onGuess: (choice: string) => void
  onDismiss: () => void
}

export default function PreferenceCard({
  active,
  feedback,
  feedbackPending,
  onGuess,
  onDismiss,
}: PreferenceCardProps) {
  const character = waitingCharacters.find((c) => c.id === active.characterId)
  if (!character) return null

  return (
    <section className="sticker preference-card tilt-left">
      <h3 className="preference-title">Boarding pass ✋</h3>
      <p className="preference-sub">
        One correct answer = one boarding opportunity. Guess what{' '}
        <strong>{character.name}</strong> loves and they'll take a seat!
      </p>

      <div className="preference-character">
        <Character
          size={72}
          color={character.color}
          mood={feedbackPending ? (feedback?.wasCorrect ? 'excited' : 'sad') : 'happy'}
        />
        <span className="preference-name">{character.name}</span>
      </div>

      {!feedbackPending && (
        <div className="preference-choices">
          {active.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className="btn btn-yellow preference-choice"
              onClick={() => onGuess(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
      )}

      {feedbackPending && feedback && (
        <div className={`quiz-feedback ${feedback.wasCorrect ? 'good' : 'oops'}`}>
          <p>
            {feedback.wasCorrect
              ? `🎉 Yes! ${character.name} hops aboard and takes a seat.`
              : `❌ Not this time — ${character.name} prefers ${feedback.correctPreference} and stays outside. Answer another question correctly to try again!`}
          </p>
          <button type="button" className="btn btn-green btn-sm" onClick={onDismiss}>
            Back to the quiz
          </button>
        </div>
      )}
    </section>
  )
}
