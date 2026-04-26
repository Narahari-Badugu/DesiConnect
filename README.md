# 🌏 MyDesiKonnect

> Carry what matters. Connect who cares.

A trusted community platform for the Desi diaspora to send packages
between India and the USA through verified travelers.

---

## Getting started on Windows 11

### Step 1 — Install Node.js (one time only)

1. Go to **https://nodejs.org**
2. Click the big green **"LTS"** button to download
3. Run the installer — just keep clicking **Next**
4. **Restart your computer** after it finishes

### Step 2 — Run the setup (one time only)

1. Extract this project folder anywhere (e.g. your Desktop)
2. Double-click **SETUP.bat**
3. Wait for it to finish (takes 2-3 minutes)

### Step 3 — Start the project every time

1. Double-click **START.bat**
2. Two black terminal windows will open
3. Your browser will automatically open to **http://localhost:3000**

That's it! 🎉

---

## What you'll see

| Address | What it is |
|---|---|
| http://localhost:3000 | Your website (frontend) |
| http://localhost:5000/health | Your API server check |

## Test accounts (pre-loaded)

After connecting to the database and running `npm run db:seed`:

| Email | Password | Role |
|---|---|---|
| priya@test.com | test123 | Sender |
| arjun@test.com | test123 | Traveler |
| admin@mydesiconnect.com | admin123 | Admin |

---

## Project structure (plain English)

```
mydesiconnect/
├── apps/
│   ├── web/        ← The website your users see (Next.js)
│   └── api/        ← The server that handles data (Express)
├── packages/
│   └── shared/     ← Code shared between web and api
├── SETUP.bat       ← Run once to install everything
└── START.bat       ← Run every time to start the project
```

---

## Next steps after setup

1. **Create a free Supabase account** at https://supabase.com
   - Create a new project
   - Copy the "Connection string" from Project Settings → Database
   - Paste it into `apps/api/.env` as the `DATABASE_URL`

2. **Run the database setup:**
   ```
   cd apps/api
   npm run db:migrate
   npm run db:seed
   ```

3. **Start building features!**

---

## Troubleshooting

**"SETUP.bat says Node.js not found"**
→ Install Node.js from nodejs.org, restart your computer, try again.

**"Port already in use"**
→ Something else is using port 3000 or 5000. Restart your computer and try again.

**"npm install failed"**
→ Check your internet connection. Try running SETUP.bat again.

**The website shows an error connecting to the API**
→ Make sure both terminal windows from START.bat are open and running.
