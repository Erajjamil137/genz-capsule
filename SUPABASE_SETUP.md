# Gen-Z Capsule — Supabase setup guide

Follow these steps to move from local JSON files to **Supabase Postgres + Storage** for production.

---

## What you get

| Feature | Local (no Supabase) | With Supabase |
|---------|---------------------|---------------|
| Users, rooms, memories | `backend-db.json` | Postgres tables |
| Weekly capsules / AI reveal | JSON file | Postgres |
| Image uploads | Base64 in JSON | `photo-dumps` Storage bucket |
| Production-safe | Demo only | Yes |

The backend **auto-detects** Supabase: if `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set, it uses Postgres; otherwise it keeps using JSON.

---

## Step 1 — Create a Supabase project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **New project**
3. Pick an organization, name (e.g. `genz-capsule`), database password, region
4. Wait until the project is **Active**

---

## Step 2 — Enable email confirmation (required for login)

1. Dashboard → **Authentication** → **Providers** → **Email**
2. Turn on **Confirm email**
3. **URL configuration:**
   - Site URL: `http://localhost:3000`
   - Redirect URLs: add `http://localhost:3000/auth/callback`

Without this, new users can register but cannot access the dashboard until verified.

---

## Step 3 — Run the database migrations

1. In Supabase Dashboard → **SQL Editor** → **New query**
2. Open this file in your repo and paste the full contents:

   - `supabase/migrations/20250608000000_initial_schema.sql`
   - `supabase/migrations/20250609000000_add_goal_content_type.sql`

3. Click **Run** for each file (or paste both in one query)

You should see success with no errors. This creates:

- `users`, `rooms`, `room_members`, `memories`, `weekly_capsules`
- `photo-dumps` storage bucket
- Row Level Security policies

**Verify:** Table Editor should list the tables above.

---

## Step 4 — Copy API keys

In Supabase Dashboard → **Project Settings** → **API**:

| Key | Where to use |
|-----|----------------|
| **Project URL** | `SUPABASE_URL` (backend) and `NEXT_PUBLIC_SUPABASE_URL` (frontend) |
| **anon public** | `NEXT_PUBLIC_SUPABASE_ANON_KEY` (frontend only) |
| **service_role** | `SUPABASE_SERVICE_ROLE_KEY` (backend only — **never** expose in frontend or git) |

---

## Step 5 — Configure environment variables

### Backend — `capsule-backend/.env`

```env
PORT=4000
JWT_SECRET=paste-a-long-random-string-here
FRONTEND_URL=http://localhost:3000
CAPSULE_DURATION_MS=3600000

SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...your-service-role-key
```

### Frontend — `capsule-frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000
API_URL=http://localhost:4000

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...your-anon-key
```

For production deploy, also set:

- `FRONTEND_URL` → your real frontend URL (e.g. `https://your-app.vercel.app`)
- `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_WS_URL` → your backend URL

---

## Step 6 — Start the app

```powershell
cd D:\genz-capsule

# Terminal 1 — backend
npm run dev --prefix capsule-backend

# Terminal 2 — frontend
npm run dev --prefix capsule-frontend
```

Or one command: `npm run dev`

### Confirm Supabase is active

Open: http://localhost:4000/health

Expected:

```json
{ "ok": true, "service": "capsule-backend", "storage": "supabase" }
```

If `"storage": "json"`, Supabase env vars are missing or wrong.

On first start the backend seeds:

- Demo user: `demo@capsule.app` / `demo1234`
- Default room: **Main Squad**

---

## Step 7 — Test the full flow

1. Open http://localhost:3000
2. Register a new account or use demo login
3. Go to **Dashboard** → open a squad room
4. Upload a **text** memory and an **image** memory
5. In Supabase **Table Editor** → `memories` — confirm rows appear
6. For images, check **Storage** → `photo-dumps` bucket
7. Click **End week & reveal** (or wait for timer) → check `weekly_capsules` table

---

## Deploying to production

| Service | Suggested host |
|---------|----------------|
| Frontend | Vercel |
| Backend | Railway, Render, or Fly.io (needs always-on + env vars) |

**Important:**

- Never commit `.env` or `.env.local`
- Never put `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` vars
- Set a strong `JWT_SECRET` (32+ random characters)
- Set `FRONTEND_URL` to your production frontend origin for CORS

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `storage: json` in /health | Add `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` to backend `.env`, restart backend |
| `Room is locked` on upload | Refresh the page — room should auto-reset to `collecting` |
| Image upload fails | Confirm migration ran (storage bucket exists) and service role key is correct |
| `relation "users" does not exist` | Run the SQL migration in Step 2 |
| CORS errors in production | Set `FRONTEND_URL` on backend to your exact frontend URL |

---

## Architecture (after setup)

```
Browser (Next.js :3000)
    │  REST + WebSocket
    ▼
Express backend (:4000)
    │  service_role key
    ▼
Supabase Postgres + Storage
```

AI runs **inside the backend** (no Python service). Real-time updates use **Socket.IO** on the same backend port.
