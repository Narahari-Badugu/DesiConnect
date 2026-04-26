@echo off
title MyDesiKonnect - Deploy to Production
color 0A

echo.
echo  =========================================
echo    MyDesiKonnect - Deploy to Production
echo  =========================================
echo.

cd /d C:\ROBO\mydesiconnect

echo  [1/3] Checking git status...
git status
echo.

echo  [2/3] Committing all changes...
git add .
git commit -m "Deploy: latest features and fixes"
if errorlevel 1 (
  echo  Nothing new to commit - already up to date!
)

echo.
echo  [3/3] Pushing to GitHub...
git push origin main
if errorlevel 1 (
  echo.
  echo  ERROR: Push failed. 
  echo  Make sure you have set up GitHub remote:
  echo    git remote add origin https://github.com/YOUR_USERNAME/mydesiconnect.git
  pause
  exit /b 1
)

echo.
echo  =========================================
echo    Pushed to GitHub!
echo  =========================================
echo.
echo  Vercel and Railway will auto-deploy in 2-3 minutes.
echo.
echo  Check deployment status:
echo    Vercel:  https://vercel.com/dashboard
echo    Railway: https://railway.app/dashboard
echo.
pause
