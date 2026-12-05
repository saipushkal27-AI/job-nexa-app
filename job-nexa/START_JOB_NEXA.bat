@echo off
cd /d "%~dp0"
if not exist "server\node_modules" (
  echo Installing Job Nexa server dependencies...
  call npm --prefix server install --omit=dev
  if errorlevel 1 (
    echo Failed to install server dependencies. Make sure Node.js 18+ and npm are installed.
    pause
    exit /b 1
  )
)
echo Starting Job Nexa server on http://localhost:5000 ...
start "" "http://localhost:5000/"
node server\src\server.js