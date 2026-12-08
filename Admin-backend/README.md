# Portfolio Admin Backend

This service powers the admin dashboard in `src/admin`. It uses the same MongoDB database and compatible collections as the existing contact and projects services.

## Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL`.
2. Install dependencies with `npm install`.
3. Create the first administrator with `npm run create-admin`.
4. Start the API with `npm run dev` or `npm start`.

The default port is `5002` (the admin login/session API already running on `projects-backend` uses `5001`, so this dashboard-data API uses the next free port).

## Protected API

All endpoints below except `/api/auth/login`, `/api/auth/logout`, and `/health` require the admin cookie or a Bearer token:

- `GET /api/dashboard`
- CRUD `/api/projects`, `/api/categories`, `/api/team`, and `/api/media`
- `GET/PATCH /api/emails/:id`
- `GET/PATCH /api/settings`
