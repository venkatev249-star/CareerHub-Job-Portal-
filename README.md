# CareerHub – Modern Job Portal

> **Where Talent Meets Opportunity.**

A full-stack, commercial-grade recruitment platform built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, **Node.js / Express**, **PostgreSQL**, and **Prisma ORM**.

---

## Architecture Overview

```text
CareerHub/
├── backend/                     # Express + TypeScript REST API (Port 5000)
│   ├── prisma/
│   │   ├── schema.prisma        # PostgreSQL data model (9 models, enums, indexes)
│   │   └── seed.ts              # Realistic idempotent development seed script
│   ├── src/
│   │   ├── config/env.ts        # Environment config & production secret guards
│   │   ├── lib/prisma.ts        # Singleton Prisma client
│   │   ├── middleware/          # Auth (JWT cookie/Bearer), RBAC, Zod, Multer, Error handler
│   │   ├── routes/              # auth, jobs, applications, candidates, companies, saved-jobs, contact, recruiters, admin
│   │   ├── utils/               # JWT helpers, slugs, custom AppError
│   │   ├── app.ts               # Express app (helmet, cors, rate limiting, routes)
│   │   └── server.ts            # Server bootstrap & graceful shutdown
│   ├── uploads/                 # Secure server-side resume storage (PDF/DOC/DOCX)
│   └── .env.example
├── frontend/                    # Next.js App Router + Tailwind CSS (Port 3000)
│   ├── public/images/           # Workplace photography (hero, about, culture)
│   ├── src/
│   │   ├── app/                 # Public pages, Auth pages, Candidate/Recruiter/Admin dashboards
│   │   ├── components/          # Reusable Navbar, Footer, JobCard, DashboardLayout, States, etc.
│   │   ├── contexts/            # AuthContext & ToastContext
│   │   ├── lib/                 # API client & formatting utilities
│   │   └── types/               # Shared TypeScript interfaces
│   ├── next.config.js           # Proxies /api/* to BACKEND_URL for same-origin HttpOnly cookies
│   └── .env.example
├── .env.example
└── package.json
```

---

## Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** 18+ (tested with Node 24)
- **PostgreSQL** 14+ (running locally or hosted)

### 2. Configure Environment Variables

Copy the example environment files and enter your local PostgreSQL credentials:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

In `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careerhub?schema=public"
JWT_SECRET="replace-with-a-random-string-at-least-32-characters"
```

### 3. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Push Schema / Run Migrations & Seed Database

Make sure PostgreSQL has a database named `careerhub` (or let Prisma create it), then:

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

*(Alternatively, for quick local setup without migration history: `npm run prisma:push && npm run prisma:seed`.)*

### 5. Run Both Servers

Terminal 1 (Backend API – `http://localhost:5000`):
```bash
npm run dev:backend
```

Terminal 2 (Frontend App – `http://localhost:3000`):
```bash
npm run dev:frontend
```

Health check: `http://localhost:5000/api/health`

---

## Development Demo Accounts (Seed Data Only)

> **Warning:** These credentials are strictly for local development and testing after running `prisma:seed`. Never use them in production.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@careerhub.dev` | `Admin@1234` |
| **Recruiter** (NovaTech Systems) | `recruiter@careerhub.dev` | `Recruiter@1234` |
| **Candidate** (Priya Nair) | `candidate@careerhub.dev` | `Candidate@1234` |

Additional seeded accounts use the same role passwords (`sophia.chen@finpulse.dev`, `daniel.ortiz@aetherlabs.dev`, `hannah.brooks@brightpath.dev`, `alex.morgan@careerhub.dev`, `liam.patel@careerhub.dev`, `maya.lin@careerhub.dev`).

---

## Production Deployment Notes

1. **Database:** Provision a managed PostgreSQL instance (RDS, Supabase, Neon, Railway). Set `DATABASE_URL` with SSL (`?sslmode=require`).
2. **Backend:** Set `NODE_ENV=production`, a cryptographically random 64-char `JWT_SECRET`, and `FRONTEND_URL` to your deployed frontend origin. Run:
   ```bash
   npm run build:backend
   npm --prefix backend run prisma:deploy
   npm --prefix backend start
   ```
3. **Frontend:** Set `BACKEND_URL` to your deployed backend base URL (e.g., `https://api.careerhub.example.com`) and `NEXT_PUBLIC_API_URL=/api`. Run:
   ```bash
   npm run build:frontend
   npm --prefix frontend start
   ```
4. **Resume Storage:** For horizontally scaled production environments, replace local disk storage (`backend/uploads`) with encrypted S3/GCS signed object storage while preserving the authorization check on `/api/candidates/resumes/:id/download`.

---

## Key Security Features

- `bcryptjs` password hashing (never returned in API responses)
- JWT authentication stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production) + `Authorization: Bearer` support
- Strict server-side Role-Based Access Control (`CANDIDATE`, `RECRUITER`, `ADMIN`)
- Recruiters restricted strictly to their own company & job listings
- Public registration restricted to `CANDIDATE` and `RECRUITER` (cannot self-register as `ADMIN`)
- Zod validation on request bodies & Prisma parameterized queries
- Duplicate application prevention via DB unique constraint `@@unique([jobId, candidateId])`
- Resume upload hardening (extension + MIME whitelist, UUID stored filenames, 5MB cap, authorized downloads only)
- `helmet`, explicit CORS allowlist, and rate limiting on `/api/auth` and `/api/contact`
