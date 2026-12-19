# GPS Tracking & EVV Verification

A portfolio demo for scheduling home-care visits and reviewing electronic visit verification (EVV) events. It includes separate admin and caregiver workspaces, GPS geofence checks, visit alerts, and date-filtered reports.

> **Demo only:** the included accounts and records are fictional. The sample-location option simulates the client's saved coordinates so the check-in flow can be shown without sharing a real device location. This project is not certified for production EVV or handling real patient information.

## Walkthrough

1. Sign in as the admin and review the dashboard, clients, caregivers, schedules, alerts, and reports.
2. Sign in as the caregiver, open the pending walkthrough visit, enable **Use simulated sample location**, then check in and check out.
3. Return to the admin account to review the resulting visit status and export the visit report as CSV.

The seed adds a completed visit and a flagged sample visit as well, so the dashboard and reports have records before you perform the walkthrough.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@evv.demo` | `DemoAdmin!123` |
| Caregiver | `caregiver@evv.demo` | `DemoCare!123` |

The login page can fill either account for you. The accounts are created by the local seed command; they are not intended for a public or production deployment.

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

   The seed command applies `server/db/schema.sql`, creates the two demo users, and inserts the walkthrough records. It requires `ALLOW_DEMO_SEED=true` and refuses to run when `NODE_ENV=production`.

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

## Portfolio summary

**GPS-Verified Home Care Visits** — Built a full-stack React and Express application for scheduling caregiver visits and reviewing location-aware check-in records. The demo covers role-based access, geofence decisions, alert review, and CSV reporting, with fictional seed data for repeatable walkthroughs.

**Suggested video sequence:** admin dashboard → create or review schedule → caregiver visit → simulated sample check-in/out → admin alert/report export. Label the sample location as simulated while recording.

## Technology

React, Vite, Tailwind CSS, Node.js, Express, PostgreSQL, Socket.IO, Leaflet.

## Project notes

- `server/db/schema.sql` is a starter schema for this demo, not a production migration system.
- `server/scripts/seedDemo.js` inserts fictional sample data and sets the demo account passwords.
- For deployment, use separate credentials and a dedicated database, set a strong JWT secret, configure the allowed frontend origin, and remove or replace the demo accounts.
