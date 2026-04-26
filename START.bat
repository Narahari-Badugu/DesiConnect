@echo off
title MyDesiKonnect — Starting...
color 0A

echo.
echo  =========================================
echo    Starting MyDesiKonnect...
echo  =========================================
echo.
echo  This will open TWO terminal windows:
echo    - Window 1: Backend API  (port 5000)
echo    - Window 2: Frontend Web (port 3000)
echo.
echo  After they start, open your browser and go to:
echo    http://localhost:3000
echo.
echo  To STOP the servers, close both terminal windows.
echo.
pause

REM Open backend in a new window
start "MyDesiKonnect — API (Backend)" cmd /k "cd /d %~dp0apps\api && echo Starting API... && npm run dev"

REM Wait 3 seconds then open frontend
timeout /t 3 /nobreak >nul
start "MyDesiKonnect — Web (Frontend)" cmd /k "cd /d %~dp0apps\web && echo Starting Web... && npm run dev"

REM Wait for frontend to boot then open browser
timeout /t 8 /nobreak >nul
start http://localhost:3000

echo.
echo  Both servers are starting in separate windows.
echo  Browser will open automatically in a moment.
echo.
