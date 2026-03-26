# InternLink UAE

## Overview

InternLink UAE is a full-stack AI-powered student internship platform for UAE students. Students can browse, filter, and apply for internships posted by verified organizations. An AI recommendation engine scores internships against student profiles. Students track milestones and receive digital certificates upon completion.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 with express-session (PostgreSQL session store)
- **Frontend**: React + Vite with Tailwind CSS, shadcn/ui, Wouter routing
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Session-based (bcryptjs password hashing, connect-pg-simple)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Demo Accounts

- **Admin**: admin@internlink.ae / admin123
- **Student**: sara.ahmed@student.ae / student123
- **Student**: khalid.hassan@student.ae / student123
- **Organization**: hr@emaartech.ae / org123456

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── internlink-uae/     # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seeder
```

## Database Schema

- `users` — all user accounts with roles (student, organization, admin)
- `student_profiles` — student profile data (skills, interests, sectors, city)
- `organizations` — org profiles with verification_status (pending/approved/rejected)
- `internships` — internship postings with sector, mode, skills required
- `applications` — student applications with status tracking
- `milestones` — task/hour logs for accepted internships
- `certificates` — auto-generated UUID certificates when internship completed
- `saved_internships` — student favorites

## API Routes

- `POST /api/auth/register` — register student or org
- `POST /api/auth/login` — login
- `GET /api/auth/me` — get current user
- `GET/PUT /api/students/profile` — student profile
- `GET/PUT /api/organizations/profile` — org profile
- `GET /api/internships` — list with filters
- `POST /api/internships` — create (org only)
- `POST /api/applications` — apply to internship
- `GET /api/applications/my` — student's applications
- `PUT /api/applications/:id/status` — update status (org only, auto-generates certificate on completed)
- `POST /api/milestones` — log milestone (student, accepted only)
- `GET /api/certificates/my` — student's certificates
- `GET /api/recommendations` — AI-scored recommendations for student
- `GET/POST/DELETE /api/saved-internships` — favorites
- `GET /api/admin/stats` — platform stats
- `PUT /api/admin/organizations/:id/verify` — approve/reject org

## AI Recommendation Logic

Scores each internship for a student using:
- **Skill match** (40 pts) — overlap between student skills and required skills
- **Sector match** (30 pts) — student's preferred sectors vs internship sector
- **Location match** (20 pts) — city/emirate matching
- **Mode bonus** (5 pts) — remote internships get bonus
- **Interest match** (5 pts) — interests appear in description

## Re-seed Database

```bash
pnpm --filter @workspace/scripts run seed
```

## Codegen (after OpenAPI changes)

```bash
pnpm --filter @workspace/api-spec run codegen
```
