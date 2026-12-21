# GPS Tracking & EVV Verification System

A full-stack Electronic Visit Verification (EVV) and GPS tracking platform for home-care agencies. It provides role-based workspaces for administrators and caregivers to schedule visits, verify check-ins and check-outs against client geofences, monitor active field visits on a live map, manage verification alerts, and export compliance reports.

## Key Features

- **Role-Based Access Control:** Separate Admin and Caregiver portals secured with JWT authentication.
- **Client & Caregiver Management:** Manage client service addresses with interactive map pin placement, 100 m geofence configuration, and caregiver profiles.
- **Visit Scheduling:** Create, assign, and track scheduled home-care visits.
- **GPS Geofence & EVV Checks:** Validates caregiver proximity to the client address, GPS signal accuracy, server-clock timestamps, device consistency, visit duration, and duplicate check-ins.
- **Live Operations Dashboard:** Real-time active visit map (Leaflet + Socket.IO), daily visit totals, and open alert summaries.
- **Alerts & Audit Trail:** Automatic alert generation for failed verification checks with severity levels, evidence details, and resolution tracking.
- **Compliance Reporting:** Date-filtered visit, attendance, and fraud reports with CSV export.
- **Interactive Sandbox (`/demo`):** Built-in browser sandbox for previewing admin and caregiver workflows without modifying database records.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Leaflet (`react-leaflet`), Socket.IO Client, Lucide Icons
- **Backend:** Node.js, Express, PostgreSQL (`pg`), Socket.IO, JWT (`jsonwebtoken`), `bcryptjs`, `haversine-distance`

## Project Structure

```text
GPS_Tracking_and_EVV_Verification/
├── client/
│   ├── public/
│   │   └── images/landing/        # Landing page images
│   ├── src/
│   │   ├── assets/                # Static SVG/image assets
│   │   ├── components/
│   │   │   ├── layout/            # Navbar, Sidebar, ProtectedRoute
│   │   │   └── ui/                # Reusable UI components (Modal, Table, Card, Badge, etc.)
│   │   ├── context/               # AuthContext, ThemeContext
│   │   ├── hooks/                 # useAuth, useTheme
│   │   ├── pages/
│   │   │   ├── admin/             # Dashboard, Clients, Caregivers, Schedules, Alerts, Reports
│   │   │   ├── caregiver/         # CaregiverDashboard, VisitDetail
│   │   │   ├── Landing.jsx        # Public landing page
│   │   │   ├── login.jsx          # Sign-in page
│   │   │   └── DemoExperience.jsx # Browser sandbox entry
│   │   ├── services/              # API client & browser sandbox store
│   │   └── utils/                 # Haversine & helper utilities
│   └── package.json
├── server/
│   ├── controllers/               # Request handlers
│   ├── db/                        # PostgreSQL pool config & schema.sql
│   ├── middleware/                # Auth & role middleware
│   ├── routes/                    # Express API routes (auth, clients, users, schedules, visits, alerts)
│   ├── scripts/                   # Database seed script (seedDemo.js)
│   ├── services/                  # EVV verification & geofence logic (evvService.js)
│   ├── .env.example               # Environment variable template
│   ├── index.js                   # Express + Socket.IO server entry point
│   └── package.json
└── README.md
```

## Local Setup

**Prerequisites:** Node.js 18+ and PostgreSQL 14+.

1. **Create a PostgreSQL database** (e.g., `createdb -U postgres evv_demo`).
2. **Configure backend environment:**
   Copy `server/.env.example` to `server/.env` and set your PostgreSQL credentials (`DATABASE_URL` or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`), `JWT_SECRET`, and `CLIENT_ORIGIN`.
3. **Apply schema and start the backend:**
   Run `server/db/schema.sql` against your database (or run `npm run db:seed` with `ALLOW_DEMO_SEED=true` for sample records), then start the API server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   The API listens on `http://localhost:5000`.
4. **Start the frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:3000`.

## Deployment Notes

- **Backend:** Set `DATABASE_URL` (or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`), `DATABASE_SSL=true` for hosted PostgreSQL (e.g. Supabase), a strong `JWT_SECRET`, and `CLIENT_ORIGIN` pointing to your deployed frontend URL.
- **Frontend:** Set `VITE_API_URL` to your deployed backend API URL (e.g. `https://your-api.onrender.com/api`) before building (`npm run build`).
