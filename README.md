# GPS Tracking & EVV Verification

A portfolio demo for scheduling home-care visits and reviewing electronic visit verification (EVV) events. It includes separate admin and caregiver workspaces, GPS geofence checks, visit alerts, and date-filtered reports.

> **Demo only:** the included accounts and records are fictional. The sample-location option simulates the client's saved coordinates so the check-in flow can be shown without sharing a real device location. This project is not certified for production EVV or handling real patient information.

## Walkthrough

1. Open `/demo` (**Explore interactive demo**) to try the admin and caregiver workspaces in the browser with fictional sample data, no database or sign-in required.
2. Or sign in at `/login` with your local database accounts to review the dashboard, clients, caregivers, schedules, alerts, and reports, and test the caregiver check-in/check-out flow with **Use simulated sample location**.
3. Export visit, attendance, or fraud reports as CSV from the admin **Reports** page.

## Local setup

Prerequisites: Node.js 18 or newer and PostgreSQL 14 or newer.

1. Create an empty local database named `evv_demo` (for example, `createdb -U postgres evv_demo`).
2. Copy `server/.env.example` to `server/.env`. Set `DB_USER` and `DB_PASSWORD` to your local PostgreSQL credentials. Set `JWT_SECRET` to a long random development secret. `DATABASE_URL` may be used instead of the individual `DB_*` values.
3. Create the schema and fictional sample records:

   ```bash
   cd server
   npm install
   npm run db:seed
   npm run dev
   ```

   The seed command applies `server/db/schema.sql` and inserts fictional walkthrough records. It requires `ALLOW_DEMO_SEED=true` and refuses to run when `NODE_ENV=production`.

4. In a second terminal:

   ```bash
   cd client
   npm install
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The API listens on port 5000. `CLIENT_ORIGIN` in the server environment controls the allowed browser origins. For hosted PostgreSQL, set `DATABASE_URL` and `DATABASE_SSL=true` when the provider requires TLS.

## Key features

- Role-based admin and caregiver sign-in
- Client and caregiver management, plus visit scheduling
- GPS check-in/check-out with configurable geofence radius
- EVV outcomes, alerts, GPS logs, and audit records
- Live admin dashboard with active visit map
- Visit, attendance, and fraud reports with CSV export
- Responsive caregiver visit flow and sample-location walkthrough

## Technology

React, Vite, Tailwind CSS, Node.js, Express, PostgreSQL, Socket.IO, Leaflet.

## Project notes

- `server/db/schema.sql` is a starter schema for this demo, not a production migration system.
- `server/scripts/seedDemo.js` inserts fictional sample data for local development.
- For deployment, use separate credentials and a dedicated database (with `DATABASE_SSL=true` when required, e.g. Supabase), set a strong `JWT_SECRET`, and configure `CLIENT_ORIGIN` and `VITE_API_URL`.
