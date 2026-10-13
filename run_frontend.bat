@echo off
echo ========================================================
echo   Starting HabitLens Frontend Server (Vite + React)
echo ========================================================
cd /d "%~dp0frontend"
if exist "%~dp0..\nodejs\npm.cmd" (
    set "PATH=%~dp0..\nodejs;%PATH%"
    call "%~dp0..\nodejs\npm.cmd" run dev
) else (
    npm run dev
)
pause
