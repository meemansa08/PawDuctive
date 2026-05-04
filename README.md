# Pawductive (Production-leaning full-stack starter)

Cute gamified self-care app with a virtual pet that progresses with your actions.

## Tech Stack
- Frontend: React + Tailwind CSS (v4) + Framer Motion
- Backend: Node.js + Express (TypeScript)
- Database: MongoDB (Mongoose)
- Auth: JWT in `httpOnly` cookie
- UI: mobile-first layout with desktop sidebar + mobile bottom nav

## Folder Structure
```
pawductive/
  apps/
    web/              # React + Tailwind + Framer Motion
    api/              # Express API (auth/tasks/chat/games/room/analytics)
  packages/
    shared/           # (reserved for shared types)
```

Key backend files:
- `apps/api/src/index.ts` (server bootstrap)
- `apps/api/src/routes/*` (API endpoints)
- `apps/api/src/models/*` (User/Pet/Task/RewardItem schemas)
- `apps/api/src/seed/seed.ts` (seed reward items)

Key frontend files:
- `apps/web/src/App.tsx` (routing)
- `apps/web/src/components/layout/*` (sidebar + bottom nav)
- `apps/web/src/pages/*` (Landing/Login/Onboarding/Dashboard/Tasks/Chat/Games/Room/Profile)

## Start Locally
1. Open a terminal in:
   `C:\Users\Meemansa\Desktop\pawductive`

2. Install deps:
   `npm install`

3. Start dev servers (web + api):
   `npm run dev`

   - Web: `http://localhost:5173`
   - API: `http://localhost:3001`

### MongoDB
By default, the API uses an in-memory MongoDB dev fallback if `MONGODB_URI` is not set.

If you have MongoDB running locally, you can set:
- `apps/api/.env` (see example)

### Seed reward items
Reward items populate the Room shop:
1. Ensure API is running.
2. Run:
   `npm run seed -w apps/api`

## API Endpoints (high level)
- `GET /api/healthz`
- Auth:
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
  - `POST /api/auth/onboarding`
- Tasks:
  - `GET /api/tasks`
  - `GET /api/tasks/today`
  - `POST /api/tasks`
  - `PATCH /api/tasks/:id/complete`
  - `DELETE /api/tasks/:id`
- Chat:
  - `POST /api/chat/respond`
- Mini games:
  - `POST /api/games/claim`
- Pet room / shop:
  - `GET /api/room`
  - `POST /api/room/buy`
- Analytics:
  - `GET /api/analytics/dashboard`

## Notes
This is an MVP-style production scaffold: core auth/tasks/pet progression + the main screens are wired end-to-end. Mini games are present as UI + reward claim plumbing; they can be further expanded for richer gameplay.

