# Gen-Z Capsule — Full Stack

AI-powered collaborative weekly memory capsule: **Next.js** + **Node.js/Express/Socket.IO** + **Supabase**.

## Architecture

| Service | Port | Role |
|---------|------|------|
| `capsule-frontend` | 3000 | React, Next.js App Router, CSR + SSR, Route Handlers |
| `capsule-backend` | 4000 | REST APIs, JWT auth, Socket.IO, in-process AI engine |
| Supabase | cloud | PostgreSQL, Storage, pgvector (production) |

## Concepts demonstrated

- **CSR** — `/dashboard`, `/capsule/[roomId]`, drag/drop, WebSocket UI (`"use client"`)
- **SSR** — `/weekly-reveal/[id]` server-fetches capsule + `generateMetadata`
- **File-based routing** — `app/login`, `app/register`, `app/capsule/[roomId]`, etc.
- **Route Handlers** — `app/api/auth/*`, `app/api/upload-memory`, `app/api/lock-room`
- **REST** — Node `POST /api/upload-memory`, `GET /api/capsule/:id`, etc.
- **WebSockets** — Socket.IO presence, AI progress, unlock events, reactions

## Quick start

### 1. Install & run

```bash
cd genz-capsule
npm install

# Terminal 1
npm run dev --prefix capsule-backend

# Terminal 2
npm run dev --prefix capsule-frontend
```

Or from root (requires `concurrently`): `npm run dev`

### 2. Open app

- http://localhost:3000
- **Demo login:** `demo@capsule.app` / `demo1234`
- Or register → Dashboard → **Main Squad** room

### 3. Weekly flow

1. **During week** — drop memories (private to you), mood tags, links
2. **End week** — click **End week & reveal** → backend AI analyzes → WebSocket progress
3. **Reveal** — cinematic story + AI mood board + Spotify embed + **download** (PNG, PDF, ZIP, TXT)

## Supabase (production database)

**Full step-by-step guide:** [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

1. Create a Supabase project
2. Run `supabase/migrations/20250608000000_initial_schema.sql` in the SQL Editor
3. Set env vars in `capsule-backend/.env` and `capsule-frontend/.env.local`
4. Restart backend — `/health` should show `"storage": "supabase"`

## Download exports

On the weekly reveal page: **Download capsule to your device**

- PNG mood board
- PDF scrapbook
- ZIP (story + JSON memories + playlist)
- Story `.txt`

## API map

| Endpoint | Method |
|----------|--------|
| `/api/auth/register` | POST |
| `/api/auth/login` | POST |
| `/api/upload-memory` | POST |
| `/api/room/:roomId/my-memories` | GET |
| `/api/lock-room` | POST |
| `/api/capsule/:id` | GET |

AI runs in-process via `capsule-backend/src/services/ai-engine.ts` (mood scoring, colors, stickers, story, playlist).

## Project layout

```text
genz-capsule/
├── capsule-frontend/   # Next.js
├── capsule-backend/    # Node + Socket.IO + AI engine
└── supabase/           # SQL schema
```
