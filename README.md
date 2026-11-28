# FixNear — Local Service Finder

FixNear is a MERN application for discovering local professionals and managing service requests, from booking through reviews.

## Requirements

- Node.js 20+
- MongoDB (local or hosted)

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Copy `frontend/.env.example` to `frontend/.env` if your API URL differs from the default.
   Configure the SMTP variables too if you want password reset emails enabled.
2. Install dependencies with `npm install`, `npm install --prefix backend`, and `npm install --prefix frontend`.
3. Start both applications with `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`). The API runs on port 5001 to avoid conflicts with macOS AirPlay Receiver on port 5000.

The first registered user can use customer or provider workflows. Create an admin by registering a user and changing their role to `admin` directly in the database; public registration intentionally does not allow admin roles.

## Features

- Short-lived JWT access tokens and rotating, HTTP-only refresh cookies
- Customer, provider, and admin roles
- Provider discovery, profile updates, request lifecycle, reviews, and aggregated trust statistics
- Responsive dashboard and public marketing pages

## API

All API routes are under `/api`. Health check: `GET /api/health`.

## Deploy

The repository includes Netlify and Render configuration. Deploy the frontend first from the repository root on Netlify; `netlify.toml` sets its base directory, build command, publish directory, and SPA fallback. Then deploy the `render.yaml` Blueprint on Render.

Set these production values in the hosting dashboards:

- Render `MONGODB_URI`: your production MongoDB connection string.
- Render `CLIENT_ORIGIN`: the deployed Netlify site origin (for example, `https://your-site.netlify.app`).
- Netlify `VITE_API_URL`: the Render service URL followed by `/api` (for example, `https://your-api.onrender.com/api`).

Render generates the JWT secrets from the Blueprint. After setting the Netlify variable, trigger a new Netlify deploy so the frontend is built with the production API URL. Configure MongoDB network access for Render before testing; avoid exposing the database broadly. Password reset email requires SMTP settings.

The Render Blueprint uses the free web service plan, which may spin down after inactivity and take longer to respond to the first request.
