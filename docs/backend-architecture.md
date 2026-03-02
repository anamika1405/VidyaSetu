# Mini School ERP Backend Architecture

## Stack
- API: Node.js + Express
- Database: PostgreSQL
- Auth: JWT
- Tenant isolation: `school_id` scope + middleware
- Security: role middleware + rate limiting

## Architecture Diagram
```mermaid
flowchart TD
  A[Browser / Mobile App] --> B[Next.js Frontend]
  B --> C[Express API /api/v1]
  C --> D[Auth Middleware JWT]
  D --> E[Tenant Guard school_id]
  E --> F[Role Middleware RBAC]
  F --> G[Module Routes]
  G --> H[(PostgreSQL)]
  G --> I[Audit Logs]

  subgraph Modules
    G1[School Onboarding]
    G2[Students]
    G3[Fees]
    G4[Payments + Receipts]
    G5[Attendance]
  end

  G --> G1
  G --> G2
  G --> G3
  G --> G4
  G --> G5
```

## Request Flow (Step-by-Step)
1. User logs in with `school_id + email + password`.
2. API validates credentials and returns JWT with `user_id`, `school_id`, and `role`.
3. Frontend sends JWT in `Authorization: Bearer <token>`.
4. `auth` middleware verifies token and attaches user context.
5. `tenantGuard` extracts `school_id` and enforces tenant scope.
6. `requireRoles(...)` checks role permissions for route-level access.
7. Route executes SQL with explicit `WHERE school_id = $1`.
8. For payment flow, API runs DB transaction:
   - create payment
   - create payment items
   - update fee assignment balances/status
   - create receipt record
9. API returns result JSON; logger records request metrics.
10. Critical changes can also be written to `audit_logs`.

## Why This Works For MVP + Scale
- Strict tenant isolation at middleware + query layers
- Transaction-safe payment handling
- Extensible normalized schema for academic years and enrollments
- Production baseline (auth, RBAC, logs, rate limit) without heavy complexity
