@echo off
title MyDesiKonnect - Database Setup
color 0A

echo.
echo  =========================================
echo    MyDesiKonnect - Saving Database URL
echo  =========================================
echo.

cd /d C:\ROBO\mydesiconnect\apps\api

(
echo PORT=5000
echo NODE_ENV=development
echo FRONTEND_URL=http://localhost:3000
echo DATABASE_URL="postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-0-us-east-1.pooler.supabase.com:6543/postgres"
echo DIRECT_URL="postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
echo JWT_ACCESS_SECRET=mydesiconnect-access-secret-change-before-going-live
echo JWT_REFRESH_SECRET=mydesiconnect-refresh-secret-change-before-going-live
echo JWT_ACCESS_EXPIRES_IN=15m
echo JWT_REFRESH_EXPIRES_IN=7d
echo RESEND_API_KEY=re_placeholder
echo EMAIL_FROM=noreply@mydesiconnect.com
echo CLOUDINARY_CLOUD_NAME=placeholder
echo CLOUDINARY_API_KEY=placeholder
echo CLOUDINARY_API_SECRET=placeholder
) > .env

echo  Database URL saved!
echo.
echo  Generating Prisma client...
call npx prisma generate

echo.
echo  =========================================
echo    Done! Now restart your API server.
echo  =========================================
echo.
echo  1. Close your API terminal window
echo  2. Open a new cmd window
echo  3. Run: cd C:\ROBO\mydesiconnect\apps\api
echo  4. Run: npm run dev
echo  5. Go to http://localhost:3000/login
echo  6. Login with: priya@test.com / test123
echo.
pause
