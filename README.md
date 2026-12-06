# 🚌 SeatQuest — Java Study Game

A gamified study website for Malaysian SPM students. Answer AI-generated
questions, then pick seats on the bus for cute passengers with
AI-assigned seating personalities.

**Architecture (assignment requirement 2):** all program logic is written
in **Java** — a plain-JDK HTTP backend (`server/src/`, no external
libraries). The frontend is a React web GUI that talks to the Java
backend over HTTP (JSON REST API on port 8080) for **all** processing:
accounts, questions, AI generation and progress.

---

## Quick start for examiners (one step)

**Prerequisites:** Java (JDK 17+, `java` on PATH) and Node.js (`npm` on
PATH). Both are pre-installed on the demo machine.

1. Double-click **`start.bat`** (in this folder)
2. Two terminal windows open (backend + frontend) and your browser
   opens **http://localhost:5173** automatically
3. Sign up, log in, pick a subject and play!

The backend auto-restarts if it crashes; close the two windows to stop.

> AI features need a Gemini key in `.env` (see below). Without it the
> game still works — the built-in question bank is used and AI
> generation is disabled.

---

## Manual start (if you prefer terminals)

**1. Start the Java backend** (port 8080):

```bash
cd server/src
javac -d out *.java      # compile (first time or after code changes)
java -cp out SeatQuestServer
```

Or simply: `bash scripts/start-backend.sh` (compiles if needed and
loads the Gemini key from `.env`).

**2. Start the frontend** (port 5173):

```bash
npm install   # first time only
npm run dev
```

**3. Open** http://localhost:5173

---

## Where data lives (all Java file I/O)

All data is stored in **plain text files** in `server/src/data/`,
managed by Java stores using plain arrays + counters:

| File | Contents | Managed by |
|---|---|---|
| `users.txt` | accounts (id, username, password, name) | `UserStore.java` |
| `records.txt` | study progress per completed game | `RecordStore.java` |
| `questions.txt` | built-in question bank | `QuestionBank.java` |

Files are created automatically on first run and survive restarts.
Delete `users.txt` to reset all accounts.

## Environment variables (`.env`)

Copy `.env.example` to `.env`. The only useful value is:

- `GEMINI_API_KEY` — free key from https://aistudio.google.com/app/apikey,
  enables AI question generation (English; **Bahasa Melayu for
  Sejarah**) and AI seat preferences. Loaded by
  `scripts/start-backend.sh` from `.env` automatically.

Optional (deployed frontend only): `VITE_API_BASE` — a public URL that
forwards to the machine running the Java backend (e.g. a Cloudflare
tunnel). Leave empty for local play.

## How the frontend and backend are connected

The React frontend sends JSON over HTTP to the Java backend:

| Frontend call | Java route | Purpose |
|---|---|---|
| `POST /api/signup`, `POST /api/login` | `SeatQuestServer` | accounts (file-backed) |
| `GET /api/question` | `SeatQuestServer` | question bank question |
| `POST /api/generate-question` | `SeatQuestServer` → Gemini | AI question |
| `POST /api/generate-preferences` | `SeatQuestServer` → Gemini | AI seat personalities |
| `POST /api/records` | `SeatQuestServer` | save progress |

Locally, Vite's dev server proxies `/api/*` to `localhost:8080`
(`vite.config.ts`), so the frontend uses relative URLs. In production,
the frontend calls the backend directly through `VITE_API_BASE`.

## Coding restrictions honoured (assignment requirement 4)

- **No Java Collections** — zero `java.util.*` collection classes; plain
  arrays with integer counters only (`User[]` + `userCount`, etc.)
- **Inheritance & polymorphism** — abstract `User` → `Student`;
  abstract `Question` → `MCQQuestion`
- **Custom exceptions** — `DuplicateUserException`,
  `InvalidCredentialsException`, `RepositoryFullException`,
  `ValidationException`, thrown and caught in the HTTP handlers
- **File I/O** — everything saved to text files and reloaded on restart

## Project structure

```
seatquest/
├── start.bat                  ← one-click launcher (backend + frontend)
├── scripts/start-backend.sh   ← compile + run backend (auto-restart)
├── src/                       ← React frontend (GUI)
│   ├── pages/                 ← Home, Login, Signup, Dashboard, StudyGame, Progress
│   ├── game/                  ← quiz engine, seat map, AI preference wiring
│   ├── context/AuthContext.tsx← login state (talks to the Java backend)
│   └── lib/apiBase.ts         ← backend URL (relative locally, tunnel in prod)
└── server/src/                ← ALL program logic (Java, JDK-only)
    ├── SeatQuestServer.java   ← HTTP server on port 8080
    ├── UserStore / RecordStore / QuestionBank  ← file I/O stores
    ├── AiQuestionFactory / PreferenceGenerator / GeminiClient  ← AI
    ├── Question → MCQQuestion, User → Student                  ← inheritance
    └── *Exception.java        ← custom exceptions
```
