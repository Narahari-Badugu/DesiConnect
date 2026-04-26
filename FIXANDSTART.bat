@echo off
title MyDesiKonnect - Fix and Start
color 0A

echo.
echo  Fixing and starting MyDesiKonnect...
echo.

cd /d C:\ROBO\mydesiconnect\apps\web

echo  [1/3] Clearing old cache and modules...
rmdir /s /q node_modules 2>nul
rmdir /s /q .next 2>nul

echo  [2/3] Installing packages...
call npm install
if errorlevel 1 (
  echo ERROR: npm install failed
  pause
  exit /b 1
)

echo  [3/3] Starting website...
echo.
echo  ========================================
echo    Website will open at:
echo    http://localhost:3000
echo  ========================================
echo.
start "" http://localhost:3000
call npx next@14.1.0 dev
