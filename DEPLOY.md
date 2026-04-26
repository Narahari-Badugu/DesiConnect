# 🚀 MyDesiKonnect — Deployment Guide

## Overview
- **Frontend** → Vercel (free)
- **Backend API** → Railway (free tier)
- **Database** → Supabase (already set up ✅)

---

## Step 1: Deploy Backend to Railway

1. Go to **railway.app** and sign up with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Connect your GitHub account and select your `mydesiconnect` repo
4. Railway will detect the `apps/api` folder
5. Set **Root Directory** to `apps/api`
6. Add these **Environment Variables** in Railway dashboard:

```
PORT=5000
NODE_ENV=production
DATABASE_URL=postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-1-us-east-2.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.nmobaeywzmebznefsned:8IYsuj8UFfBAH8Rh@aws-1-us-east-2.pooler.supabase.com:5432/postgres
JWT_ACCESS_SECRET=mydesiconnect-prod-access-secret-change-this-32chars
JWT_REFRESH_SECRET=mydesiconnect-prod-refresh-secret-change-this-32chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
RESEND_API_KEY=re_placeholder
EMAIL_FROM=noreply@mydesiconnect.com
FRONTEND_URL=https://your-app.vercel.app
```

7. Click **Deploy** — Railway gives you a URL like `https://mydesiconnect-api.railway.app`
8. **Copy that URL** — you need it for Step 2

---

## Step 2: Deploy Frontend to Vercel

1. Go to **vercel.com** and sign up with GitHub
2. Click **"Add New Project"** → import your `mydesiconnect` repo
3. Set **Root Directory** to `apps/web`
4. Add this **Environment Variable**:
   ```
   NEXT_PUBLIC_API_URL=https://your-api-url.railway.app
   ```
   (Replace with your actual Railway URL from Step 1)
5. Click **Deploy**
6. Vercel gives you a URL like `https://mydesiconnect.vercel.app`

---

## Step 3: Update CORS

Go back to Railway, update `FRONTEND_URL` to your Vercel URL:
```
FRONTEND_URL=https://mydesiconnect.vercel.app
```

---

## Step 4: Push your code to GitHub

```bash
cd C:\ROBO\mydesiconnect
git add .
git commit -m "Add all features - ready for production"
git push origin main
```

Both Railway and Vercel will auto-deploy when you push to GitHub!

---

## Your live URLs after deployment:
- 🌐 Website: `https://mydesiconnect.vercel.app`
- ⚙️ API: `https://mydesiconnect-api.railway.app`
- 🏥 Health: `https://mydesiconnect-api.railway.app/health`
