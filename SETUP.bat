@echo off
title MyDesiKonnect — Setup
color 0A

echo.
echo  =========================================
echo    MyDesiKonnect — First Time Setup
echo  =========================================
echo.

REM ── Check Node.js ─────────────────────────────────────────
echo  [1/4] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo  ERROR: Node.js is not installed!
    echo.
    echo  Please do this:
    echo  1. Open your browser
    echo  2. Go to: https://nodejs.org
    echo  3. Click the big green "LTS" download button
    echo  4. Run the installer (click Next, Next, Finish)
    echo  5. RESTART your computer
    echo  6. Double-click this file again
    echo.
    pause
    exit /b 1
)
echo  Node.js found: OK
echo.

REM ── Install root dependencies ──────────────────────────────
echo  [2/4] Installing project dependencies...
echo  (This may take 2-3 minutes. Please wait...)
echo.
call npm install
if errorlevel 1 (
    echo  ERROR: npm install failed. Check your internet connection.
    pause
    exit /b 1
)
echo.

REM ── Install API dependencies ───────────────────────────────
echo  [3/4] Installing backend (API) dependencies...
cd apps\api
call npm install
if errorlevel 1 (
    echo  ERROR: API npm install failed.
    pause
    exit /b 1
)
cd ..\..
echo.

REM ── Install Web dependencies ───────────────────────────────
echo  [4/4] Installing frontend (Web) dependencies...
cd apps\web
call npm install
if errorlevel 1 (
    echo  ERROR: Web npm install failed.
    pause
    exit /b 1
)
cd ..\..

echo.
echo  =========================================
echo    Setup complete!
echo  =========================================
echo.
echo  Now run START.bat to launch the project.
echo.
pause
