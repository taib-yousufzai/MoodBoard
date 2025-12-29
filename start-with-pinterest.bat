@echo off
echo Starting Mood Board Builder with Pinterest Integration...
echo.

REM Check if server dependencies are installed
if not exist "server\node_modules\" (
    echo Installing server dependencies...
    cd server
    call npm install
    cd ..
    echo.
)

REM Start the proxy server in a new window
echo Starting Pinterest Proxy Server...
start "Pinterest Proxy Server" cmd /k "cd server && npm start"

REM Wait a moment for the server to start
timeout /t 3 /nobreak > nul

REM Start the frontend
echo Starting Frontend...
echo.
call npm run dev

pause
