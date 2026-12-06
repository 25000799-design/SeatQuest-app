@echo off
REM ============================================================
REM SeatQuest - start everything with one double-click
REM   1. Java backend  (port 8080, Gemini AI + all data)
REM   2. Frontend      (port 5173, the website)
REM
REM The backend AUTO-RESTARTS if it ever crashes - the only way
REM to stop it is closing the "SeatQuest Backend" window.
REM ============================================================
cd /d "%~dp0"

echo Starting SeatQuest frontend on port 5173...
start "SeatQuest Frontend" cmd /k "npm run dev"

echo Starting SeatQuest backend (auto-restart mode)...
start "SeatQuest Backend" cmd /k "bash scripts\start-backend.sh || echo Backend exited - restarting in 3s... && timeout /t 3 /nobreak >nul && bash scripts\start-backend.sh"

timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo SeatQuest is running: http://localhost:5173
echo (Two extra windows opened - keep them open while playing.)
timeout /t 5
