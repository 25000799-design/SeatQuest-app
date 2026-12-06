#!/usr/bin/env bash
# ============================================================
# SeatQuest — start the Java backend WITH the Gemini key.
#
# The Java server reads GEMINI_API_KEY / GEMINI_MODEL from the
# OS environment (System.getenv). It cannot read .env itself,
# so this script extracts the GEMINI_* lines from .env and
# launches the server on port 8080 with them.
#
# Usage:   bash scripts/start-backend.sh
# Stop:    Ctrl + C
# ============================================================
set -euo pipefail
ENV_FILE="$(cd "$(dirname "$0")/.." && pwd)/.env"
cd "$(dirname "$0")/../server/src"

ENV_FILE="${ENV_FILE}" # already absolute (see top of script)

# ---- pull GEMINI_* values out of .env (comments and blanks ignored) ----
if [ -f "$ENV_FILE" ]; then
  GEMINI_KEY_LINE="$(grep -E '^GEMINI_API_KEY=' "$ENV_FILE" | tail -1 || true)"
  GEMINI_MODEL_LINE="$(grep -E '^GEMINI_MODEL=' "$ENV_FILE" | tail -1 || true)"
  if [ -n "$GEMINI_KEY_LINE" ]; then export GEMINI_API_KEY="${GEMINI_KEY_LINE#GEMINI_API_KEY=}"; fi
  if [ -n "$GEMINI_MODEL_LINE" ]; then export GEMINI_MODEL="${GEMINI_MODEL_LINE#GEMINI_MODEL=}"; fi
fi

export GEMINI_API_KEY="${GEMINI_API_KEY:-}"
if [ -z "$GEMINI_API_KEY" ] || [ "$GEMINI_API_KEY" = "YOUR_GEMINI_API_KEY_HERE" ]; then
  echo "WARNING: GEMINI_API_KEY not set - AI generation disabled (question bank only)."
  unset GEMINI_API_KEY
fi

# ---- compile if any source is newer than the build output, then run ----
NEED_BUILD=0
if [ ! -d out ]; then NEED_BUILD=1
else
  for f in *.java; do
    if [ "$f" -nt out ]; then NEED_BUILD=1; break; fi
  done
fi
if [ "$NEED_BUILD" = "1" ]; then
  echo "Compiling Java sources..."
  javac -d out *.java
fi

echo "Starting SeatQuest backend on http://localhost:8080 ..."
java -cp out SeatQuestServer

# fall through here only if the JVM exited — restart loop keeps
# the backend alive until the operator closes the window
echo "Backend exited (exit $?). Restarting in 3 seconds... (close this window to stop)"
sleep 3
exec bash "$0"
