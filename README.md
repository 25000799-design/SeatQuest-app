# 🚌 SeatQuest — Frontend Foundation (Phase 1)

A gamified AI-powered study website with a playful, colourful editorial design.
**This phase is frontend-only**: no Supabase, no OpenAI, no real accounts — all data is mock data.

## How to run it on your computer

You need **Node.js** installed (already installed on this machine ✅).

1. Open a terminal (Git Bash, PowerShell or VS Code's terminal)
2. Go to the project folder:
   ```
   cd "C:\Users\Shahril Rizqin\OneDrive\Desktop\CODING\my-web-app\seatquest"
   ```
3. Start the dev server:
   ```
   npm run dev
   ```
4. Open **http://localhost:5173** in your browser 🎉
5. Press `Ctrl + C` in the terminal to stop the server.

> The page auto-refreshes whenever you save a file — that's the magic of Vite!

## Project structure (where everything lives)

```
seatquest/
├── index.html                ← the HTML shell (loads Google Fonts)
├── src/
│   ├── main.tsx              ← entry point: renders the App
│   ├── App.tsx               ← the routes (map of all pages)
│   ├── index.css             ← global styles: colours, buttons, scalloped edges
│   ├── data/
│   │   └── mockData.ts       ← ✏️ ALL the fake data (subjects, quiz, sessions)
│   ├── components/
│   │   ├── layout/           ← Navbar, Footer, Layout (page frame)
│   │   ├── auth/             ← AuthShell (shared login/signup layout)
│   │   └── illustrations/    ← SVG drawings: bus, characters, flowers, stars
│   └── pages/
│       ├── Home.tsx          ← landing page
│       ├── Login.tsx         ← login form (demo)
│       ├── Signup.tsx        ← sign-up form (demo)
│       ├── Dashboard.tsx     ← subject + difficulty pickers
│       ├── StudyGame.tsx     ← sample quiz with the bus stop scene
│       └── Progress.tsx      ← sample progress log
```

## Beginner tips

- **Want to change the colours?** Edit the `:root { ... }` block at the top of `src/index.css`.
- **Want different quiz questions?** Edit `src/data/mockData.ts` — it's all in one place.
- **Want to add a page?** Create a file in `src/pages/`, then add a `<Route>` in `src/App.tsx`.
- The bus, characters, flowers and stars are **SVG drawings** in `src/components/illustrations/` — pure code, no image files needed.

## Next phase (not built yet)

- Real authentication (Supabase)
- AI-generated questions (OpenAI)
- Saving progress to a database
