# Gen-Z Capsule — Requirements (from project spec)

## Vision

A collaborative digital time capsule where friends upload daily/weekly memories (photos, thoughts, goals, songs, memes). At period end the capsule **locks**, AI builds a **Pinterest-style mood board**, and the group can **download** PNG/PDF and revisit past capsules with AI reflections.

## User actions

- Upload photos, notes, goals, songs, memes
- Invite friends to the same capsule
- Private drops during the collection period
- View cinematic mood board after reveal
- Export mood board (PNG, PDF, ZIP)

## AI responsibilities

- Mood detection and sentiment
- Weekly summary and story generation
- Color palette and sticker layout
- Playlist curation
- Future reflection on past capsules (roadmap)

## System workflow (implemented vs planned)

| Step | Requirement | Status |
|------|-------------|--------|
| 1 | Signup / Login / Logout / Protected routes | ✅ Supabase Auth + middleware |
| 1 | Email verification before dashboard | ✅ |
| 2 | Create capsule (squad room) | ✅ |
| 3 | Join via invite code | ✅ |
| 4 | Upload memories (text, image, song, goal, meme…) | ✅ |
| 5 | Real-time presence & reactions | ✅ Socket.IO |
| 6 | Lock at week end → AI processing | ✅ |
| 7 | Mood board reveal + download | ✅ |
| 8 | Daily lock at 11:59 PM | ⚠️ App uses **weekly** demo timer (configurable) |
| 9 | Voice notes | 🔜 content type planned |
| 10 | Future reflection engine | 🔜 roadmap |

## Tech stack (as built)

- **Frontend:** Next.js App Router, React, Tailwind, Framer Motion
- **Auth:** Supabase Auth (email confirmation) + JWT to backend API
- **Backend:** Express REST + Socket.IO + in-process AI
- **Database:** Supabase PostgreSQL
- **Storage:** Supabase `photo-dumps` bucket
- **Export:** html2canvas + jsPDF + JSZip

## Auth flow

```
Register → verification email → click link → /auth/callback → Dashboard
Login (unverified) → blocked → /verify-email
Protected: /dashboard, /capsule/*, /weekly-reveal/*
```

## Supabase email settings

In Dashboard → **Authentication** → **Providers** → Email:

- Enable **Confirm email**
- Set Site URL: `http://localhost:3000` (dev) or your production URL
- Add redirect URL: `http://localhost:3000/auth/callback`
