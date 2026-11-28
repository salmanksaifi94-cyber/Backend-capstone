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
