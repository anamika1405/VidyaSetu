# End-to-End Execution Walkthrough

This walkthrough covers all three executed steps:
1. Migration + seed data
2. Postman API collection
3. Next.js frontend connected to backend

## Step 1: Migration + Seed Data

### What was created
- Migration folder: `backend/sql/migrations/`
- Initial migration: `001_init_schema.sql`
- Demo seed: `002_seed_demo_school.sql`
- Migration runner: `backend/scripts/migrate.js`
- Seed runner: `backend/scripts/seed.js`

### Visual flow
```mermaid
flowchart LR
  A[npm run migrate] --> B[Read 001_init_schema.sql]
  B --> C[Create tables, constraints, indexes, triggers]
  D[npm run seed] --> E[Read 002_seed_demo_school.sql]
  E --> F[Insert demo school + users + classes + students + fees + payments + attendance]
```

### Why this matters
- Converts schema setup into repeatable commands.
- Gives one real tenant dataset to test all core flows immediately.
- Keeps multi-tenant checks realistic (`school_id` everywhere).

### Run commands
```bash
cd backend
npm install
npm run migrate
npm run seed
npm run dev
```

## Step 2: Postman Collection

### What was created
- `backend/postman/Mini-School-ERP.postman_collection.json`

### Visual API map
```mermaid
graph TD
  A[Health] --> B[Auth]
  B --> C[Schools]
  B --> D[Students]
  B --> E[Fees]
  B --> F[Payments]
  B --> G[Attendance]
```

### Included request groups
- Health
- School onboarding
- Auth (`register`, `login`)
- Students (`create`, `list`)
- Fees (`structure`, `assignment`, `due-report`)
- Payments (`record`, `collection-report`)
- Attendance (`session`, `monthly-summary`)

### Productivity details
- Collection variables already added:
  - `baseUrl`
  - `schoolId`
  - `email`
  - `password`
  - IDs for class/student/fee assignment
- Login test script stores JWT into `{{token}}` automatically.

## Step 3: Frontend Scaffold Connected to Backend

### What was created
- `frontend/package.json`
- `frontend/app/layout.js`
- `frontend/app/page.js`
- `frontend/app/globals.css`
- `frontend/.env.local.example`

### UI/flow diagram
```mermaid
sequenceDiagram
  participant U as User
  participant F as Next.js Frontend
  participant B as Express Backend
  participant P as PostgreSQL
  U->>F: Enter school_id/email/password
  F->>B: POST /auth/login
  B->>P: Validate user
  P-->>B: User + role + school_id
  B-->>F: JWT token
  U->>F: Click Students/Dues/Collection/Attendance
  F->>B: GET module endpoints with Bearer token
  B->>P: Tenant-scoped queries (school_id)
  P-->>B: Result rows
  B-->>F: JSON response
  F-->>U: Dashboard cards and lists
```

### Design direction used
- Non-default typography (`Manrope`)
- Layered radial-gradient background
- Card-based module panels
- Mobile-friendly responsive grid

### Run commands
```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

## Step-by-step validation checklist

1. Start backend and verify `GET /health`.
2. Login in Postman or frontend using seeded credentials.
3. Fetch students list.
4. Fetch due report.
5. Fetch collection report.
6. Fetch attendance summary.
7. Confirm all records are from same `school_id`.

## Seeded credentials
- `school_id`: `11111111-1111-1111-1111-111111111111`
- `email`: `schooladmin@sunrise.edu.in`
- `password`: `Password@123`
