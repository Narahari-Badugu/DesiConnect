@echo off
cd /d C:\ROBO\mydesiconnect\apps\api
(
echo PORT=5000
echo NODE_ENV=development
echo FRONTEND_URL=http://localhost:3000
echo DATABASE_URL="postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-1-us-east-2.pooler.supabase.com:6543/postgres?pgbouncer=true"
echo DIRECT_URL="postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-1-us-east-2.pooler.supabase.com:5432/postgres"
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
echo.
echo Done! .env updated with correct region us-east-2
echo.
echo Now restart your API:
echo   Press Ctrl+C in the API terminal
echo   Then run: npm run dev
echo.
pause
