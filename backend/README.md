# Mini School ERP Backend

## Run Locally
1. Install dependencies:
```bash
cd backend
npm install
```
2. Create `.env` from `.env.example`.
3. Create PostgreSQL database (example: `mini_school_erp`).
4. Run migrations:
```bash
npm run migrate
```
5. Seed demo school data:
```bash
npm run seed
```
6. Start server:
```bash
npm run dev
```

## API Base
- `http://localhost:4000/api/v1`

## Quick Endpoints
- `POST /auth/register`
- `POST /auth/login`
- `POST /schools/onboard`
- `POST /schools/academic-years`
- `POST /schools/classes`
- `POST /students`
- `GET /students?q=...`
- `POST /fees/structures`
- `POST /fees/assignments`
- `GET /fees/due-report`
- `POST /payments`
- `GET /payments/collection-report`
- `POST /attendance/sessions`
- `GET /attendance/monthly-summary?month=YYYY-MM`

## Demo Tenant Credentials (seed)
- `school_id`: `11111111-1111-1111-1111-111111111111`
- `email`: `schooladmin@sunrise.edu.in`
- `password`: `Password@123`

## Postman Collection
- Import: `backend/postman/Mini-School-ERP.postman_collection.json`
