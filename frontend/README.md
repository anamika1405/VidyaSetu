# Mini School ERP Frontend

## Run Locally
1. Install dependencies:
```bash
cd frontend
npm install
```
2. Create `.env.local` from `.env.local.example`.
3. Start app:
```bash
npm run dev
```

## URL
- `http://localhost:3000`

## Connected Backend Endpoints
- `POST /api/v1/auth/login`
- `GET /api/v1/students`
- `GET /api/v1/fees/due-report`
- `GET /api/v1/payments/collection-report`
- `GET /api/v1/attendance/monthly-summary`
