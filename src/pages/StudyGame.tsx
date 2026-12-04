/* StudyGame — a temporary sample quiz.
   One question at a time, four answers, and a bus stop scene:
   every correct answer lets a waiting character board the bus! 🚌 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sampleQuiz, waitingCharacters } from '../data/mockData'
import BusIllustration from '../components/illustrations/BusIllustration'
import { Character, Flower } from '../components/illustrations/Doodles'
import './StudyGame.css'

export default function StudyGame() {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const currentQuestion = sampleQuiz[questionIndex]
  const isCorrect = chosen !== null && chosen === currentQuestion.correctIndex
  // number of riders who have boarded = number answered correctly
  const boarded = score

  const chooseAnswer = (index: number) => {
    if (chosen !== null) return // already answered this question
    setChosen(index)
    if (index === currentQuestion.correctIndex) {
      setScore((s) => s + 1)
    }
  }

  const nextQuestion = () => {
    if (questionIndex + 1 >= sampleQuiz.length) {
      setFinished(true)
    } else {
      setQuestionIndex((i) => i + 1)
      setChosen(null)
    }
  }

  /* ---------- finished screen ---------- */
  if (finished) {
    return (
      <div className="study container">
        <div className="sticker finish-card text-center tilt-left">
          <h1 className="finish-title">Ride complete! 🎉</h1>
          <p className="finish-sub">
            You filled <strong>{score} of {sampleQuiz.length}</strong> seats on the bus.
          </p>
          <div className="finish-bus">
            <BusIllustration size={300} />
          </div>
          <div className="finish-actions">
            <Link to="/dashboard" className="btn btn-coral">Ride again</Link>
            <Link to="/progress" className="btn btn-blue">See my progress</Link>
          </div>
        </div>
      </div>
    )
  }

  /* ---------- quiz screen ---------- */
  return (
    <div className="study container">
      <header className="study-header">
        <h1 className="study-title">Quiz <em>stop</em></h1>
        <p className="study-meta">
          Question {questionIndex + 1} of {sampleQuiz.length} · Score {score} 🎟
        </p>
        <Flower size={34} color="#ff7fa8" className="study-flower" />
      </header>

      <div className="study-grid">
        {/* ---- the quiz card ---- */}
        <section className="sticker quiz-card">
          <h2 className="quiz-question">{currentQuestion.question}</h2>

          <div className="quiz-answers">
            {currentQuestion.answers.map((answer, index) => {
              let state = ''
              if (chosen !== null) {
                if (index === currentQuestion.correctIndex) state = 'correct'
                else if (index === chosen) state = 'wrong'
              }
              return (
                <button
                  key={answer}
                  type="button"
                  className={`quiz-answer ${state}`}
                  onClick={() => chooseAnswer(index)}
                  disabled={chosen !== null}
                >
                  <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                  {answer}
                </button>
              )
            })}
          </div>

          {chosen !== null && (
            <div className={`quiz-feedback ${isCorrect ? 'good' : 'oops'}`}>
              <p>
                {isCorrect
                  ? '✅ Correct! A rider hops on the bus.'
                  : `❌ Oops! The answer was "${currentQuestion.answers[currentQuestion.correctIndex]}".`}
              </p>
              <button type="button" className="btn btn-green btn-sm" onClick={nextQuestion}>
                {questionIndex + 1 >= sampleQuiz.length ? 'Finish ride' : 'Next stop →'}
              </button>
            </div>
          )}
        </section>

        {/* ---- bus stop scene ---- */}
        <aside className="bus-stop">
          <div className="bus-stop-road" aria-hidden="true" />
          <div className="bus-stop-bus">
            <BusIllustration size={260} />
          </div>

          <p className="bus-stop-label">Waiting at the stop</p>
          <div className="waiting-row">
            {waitingCharacters.map((character, index) => {
              const hasBoarded = index < boarded
              return (
                <div key={character.id} className={`waiting-char ${hasBoarded ? 'boarded' : ''}`}>
                  <Character
                    size={54}
                    color={character.color}
                    mood={hasBoarded ? 'excited' : chosen === null ? 'happy' : 'sad'}
                  />
                  <span className="waiting-name">{character.name}</span>
                </div>
              )
            })}
          </div>
          <p className="bus-stop-note">
            Answer correctly to fill all {sampleQuiz.length} seats!
          </p>
        </aside>
      </div>
    </div>
  )
}
