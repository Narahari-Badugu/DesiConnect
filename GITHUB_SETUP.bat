@echo off
title MyDesiKonnect - GitHub Setup
color 0A

echo.
echo  =========================================
echo    MyDesiKonnect - GitHub Setup
echo  =========================================
echo.
echo  This will set up Git and push your code to GitHub.
echo.

cd /d C:\ROBO\mydesiconnect

REM Step 1: Initialize Git
echo  [1/5] Setting up Git...
git init
git config user.email "your@email.com"
git config user.name "MyDesiKonnect"

REM Step 2: Create .gitignore entries
echo node_modules/ >> .gitignore
echo .next/ >> .gitignore
echo dist/ >> .gitignore
echo .env >> .gitignore
echo .env.local >> .gitignore

REM Step 3: Stage all files
echo  [2/5] Staging files...
git add .
git commit -m "Initial commit: MyDesiKonnect MVP"

echo.
echo  [3/5] Opening GitHub to create repository...
echo.
echo  =========================================
echo  IMPORTANT - Do this in your browser:
echo  =========================================
echo.
echo  1. Go to: https://github.com/new
echo  2. Repository name: mydesiconnect
echo  3. Set to PRIVATE
echo  4. Do NOT check "Add README"
echo  5. Click "Create repository"
echo  6. Copy the repo URL (looks like):
echo     https://github.com/YOUR_NAME/mydesiconnect.git
echo.
echo  =========================================
echo.
start "" "https://github.com/new"

set /p REPO_URL="Paste your GitHub repo URL here: "

echo.
echo  [4/5] Connecting to GitHub...
git remote add origin %REPO_URL%
git branch -M main

echo.
echo  [5/5] Pushing code to GitHub...
git push -u origin main

if errorlevel 1 (
  echo.
  echo  Push failed. You may need to authenticate.
  echo  GitHub now uses tokens instead of passwords.
  echo  Go to: https://github.com/settings/tokens
  echo  Generate a new token with "repo" permission
  echo  Use that token as your password when prompted.
  pause
  exit /b 1
)

echo.
echo  =========================================
echo    Code is on GitHub!
echo  =========================================
echo.
echo  Now deploy:
echo.
echo  BACKEND (Railway - free):
echo  1. Go to: https://railway.app
echo  2. Sign in with GitHub
echo  3. New Project - Deploy from GitHub
echo  4. Select mydesiconnect repo
echo  5. Set Root Directory: apps/api
echo  6. Add environment variables (see DEPLOY.md)
echo.
echo  FRONTEND (Vercel - free):
echo  1. Go to: https://vercel.com
echo  2. Sign in with GitHub  
echo  3. Add New Project - import mydesiconnect
echo  4. Set Root Directory: apps/web
echo  5. Add: NEXT_PUBLIC_API_URL = your Railway URL
echo.
start "" "https://railway.app"
start "" "https://vercel.com"
echo.
pause
