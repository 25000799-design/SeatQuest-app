/* Home — the front cover of our magazine.
   Asymmetric hero, overlapping stickers, scalloped pink band,
   "how it works" steps and a friendly sign-off. */
import { Link } from 'react-router-dom'
import BusIllustration from '../components/illustrations/BusIllustration'
import { Flower, Star, Sparkle, Character } from '../components/illustrations/Doodles'
import { subjects } from '../data/mockData'
import './Home.css'

const steps = [
  { number: '01', title: 'Pick a subject', text: 'Choose what you want to learn today — Mathematics, Biology, Chemistry, Physics or History.', color: 'var(--pink-soft)' },
  { number: '02', title: 'Answer questions', text: 'The bus asks you fun questions. Every correct answer fills a seat!', color: 'var(--blue-soft)' },
  { number: '03', title: 'Fill the bus', text: 'Collect riders, grow your streak and watch your progress bloom.', color: 'var(--yellow-soft)' },
]

export default function Home() {
  return (
    <div className="home">
      {/* ============ HERO — big headline + bus, overlapping stickers ============ */}
      <section className="hero container">
        <div className="hero-copy">
          <span className="badge">✨ The learning bus is boarding</span>
          <h1 className="hero-title">
            Hop on the <em>bus</em>,<br />fill your brain,<br />
            <span className="underline-squiggle">one seat at a time</span>.
          </h1>
          <p className="hero-text">
            SeatQuest turns SPM revision into a joyful ride. Answer questions from your
            Biology, Chemistry, Physics, Maths and History syllabus, pick up cute
            passengers and fill your bus with knowledge.
          </p>
          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-coral btn-lg">Start Learning</Link>
            <Link to="/login" className="btn btn-cream">I already have a ticket</Link>
          </div>
          <div className="hero-riders" aria-hidden="true">
            <Character size={52} color="#ff7fa8" mood="excited" />
            <Character size={52} color="#4cc5e0" />
            <Character size={52} color="#ffcf5c" mood="excited" />
            <Character size={52} color="#6cbf6a" />
            <p className="hero-riders-note">+2,341 riders joined this week*</p>
          </div>
        </div>

        <div className="hero-art">
          <Star size={40} className="floaty floaty-1" />
          <Sparkle size={26} color="#ff7fa8" className="floaty floaty-2" />
          <Flower size={54} color="#4cc5e0" className="floaty floaty-3" />
          <div className="hero-bus-frame tilt-right">
            <BusIllustration size={380} />
          </div>
          <div className="hero-ticket sticker tilt-left">
            <p className="ticket-route">ROUTE 42 · KNOWLEDGE</p>
            <p className="ticket-stop">Next stop: <strong>Smart Town</strong> 🚌</p>
          </div>
        </div>
      </section>

      {/* ============ SUBJECTS — pink scalloped band with blob cards ============ */}
      <section
        className="subjects-band has-scallop scallop-top scallop-bottom"
        style={{ ['--scallop-color' as string]: 'var(--coral-soft)' }}
      >
        <div className="container subjects-inner">
          <h2 className="band-title">Where shall we <em>ride</em> today?</h2>
          <p className="band-sub">Your five SPM subjects, endless adventures.</p>

          <div className="subject-row">
            {subjects.map((subject, i) => (
              <div key={subject.id} className={`subject-blob subject-${subject.color} ${i % 2 ? 'tilt-right' : 'tilt-left'}`}>
                <span className="subject-emoji">{subject.emoji}</span>
                <p className="subject-name">{subject.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS — overlapping numbered stickers ============ */}
      <section className="container how">
        <h2 className="band-title">How the <em>journey</em> works</h2>

        <div className="how-steps">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className={`sticker how-step ${i === 1 ? 'tilt-right' : 'tilt-left'}`}
              style={{ background: step.color }}
            >
              <span className="how-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
          <Flower size={64} color="#ff7fa8" className="how-flower" />
        </div>
      </section>

      {/* ============ CALL TO ACTION — turquoise scalloped band ============ */}
      <section
        className="cta-band has-scallop scallop-top"
        style={{ ['--scallop-color' as string]: 'var(--blue-soft)' }}
      >
        <div className="container cta-inner">
          <Sparkle size={30} color="#ffefc7" className="floaty floaty-1" />
          <h2>Your seat is <em>waiting</em>.</h2>
          <p>Join SeatQuest today — the first ride is free and the fun never stops.</p>
          <Link to="/signup" className="btn btn-yellow btn-lg">Grab a free ticket</Link>
          <p className="cta-note">* Mock data — no real riders yet, but you could be the first!</p>
        </div>
      </section>
    </div>
  )
}
