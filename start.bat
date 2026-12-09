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

REM ---- locate bash (Git Bash) for the backend script ----
REM Try PATH first; if not found, fall back to the standard Git install locations.
set "BASH_EXE=bash"
where bash >nul 2>nul
if errorlevel 1 (
    if exist "C:\Program Files\Git\bin\bash.exe" (
        set "BASH_EXE=C:\Program Files\Git\bin\bash.exe"
    ) else if exist "C:\Program Files (x86)\Git\bin\bash.exe" (
        set "BASH_EXE=C:\Program Files (x86)\Git\bin\bash.exe"
    ) else (
        echo ERROR: Git Bash was not found on this machine.
        echo Install Git for Windows ^(https://git-scm.com/download/win^)^,
        echo then run this file again.
        pause
        exit /b 1
    )
)

echo Starting SeatQuest frontend on port 5173...
start "SeatQuest Frontend" cmd /k "npm run dev"

echo Starting SeatQuest backend (auto-restart mode)...
start "SeatQuest Backend" cmd /k ""%BASH_EXE%" scripts\start-backend.sh || echo Backend exited - restarting in 3s... && timeout /t 3 /nobreak >nul && "%BASH_EXE%" scripts\start-backend.sh"

timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo SeatQuest is running: http://localhost:5173
echo (Two extra windows opened - keep them open while playing.)
timeout /t 5
