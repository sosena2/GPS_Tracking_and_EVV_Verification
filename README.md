# GPS Tracking & EVV Verification System

A full-stack web application for GPS-based caregiver check-in/check-out and Electronic Visit Verification (EVV), built for home-care and field-service compliance use cases. The system verifies caregiver attendance in real time using geofencing, flags irregular activity, and generates audit-ready reports for administrators.

## Overview

Home-care and field-service organizations need proof that a scheduled visit actually happened at the right place and time. This system solves that by having caregivers check in/out via GPS from their assigned client location, while the backend validates the location against a geofence, timestamps the event, and flags anything suspicious (fake GPS, early departure, duplicate check-ins) for admin review.

## Features

- **Role-based auth** — separate login flows and permissions for administrators and caregivers
- **Client & location management** — admins register clients with authorized GPS service locations
- **Visit scheduling** — assign caregivers to clients with defined date/time windows
- **GPS check-in/check-out** — captures latitude, longitude, accuracy, device info, and timestamp; validates against a configurable geofence radius
- **EVV verification engine** — cross-checks GPS, timing, device, and duration to assign a visit status (Approved / Warning / Rejected / Fraud Alert)
- **Live monitoring dashboard** — real-time view of active, completed, and missed visits with GPS activity map
- **Alerts** — automatic notifications for GPS mismatches, missed visits, and early departures
- **Reporting** — attendance and audit logs, exportable to PDF/Excel by date range

## Tech Stack

**Frontend:** React, Vite
**Backend:** Node.js, Express
**Database:** PostgreSQL
**Deployment:** Vercel (frontend), Render (backend), Supabase (database)

## How Check-In Verification Works

1. Caregiver opens their assigned visit and taps **Check In**
2. Device GPS coordinates, accuracy, and timestamp are captured
3. Backend calculates the distance between the caregiver's location and the client's registered location
4. If within the allowed radius (default: 100m), the visit is approved and activated; otherwise it's rejected or flagged
5. Check-out repeats the process and calculates total visit duration
6. All events are written to an audit log for later reporting

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL instance (or a Supabase project)

### Installation

```bash
git clone https://github.com/sosena2/GPS_Tracking_and_EVV_Verification.git
cd GPS_Tracking_and_EVV_Verification

# Backend
cd server
npm install
cp .env.example .env   # add your DB and JWT secrets
npm run dev

# Frontend
cd ../client
npm install
npm run dev
```

### Environment Variables
DATABASE_URL=
JWT_SECRET=
GEOFENCE_RADIUS_METERS=100

## Demo Access

User accounts are currently created by an administrator rather than via public self-signup. To try the live demo, [request a demo login](mailto:your-email@example.com) or see the screenshots below.

## Roadmap

- Selfie/photo verification at check-in
- Mobile app companion for caregivers
- Configurable fraud-detection thresholds

## License

MIT
