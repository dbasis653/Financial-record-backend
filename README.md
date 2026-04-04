# Zorvyn Finance Management API

A finance dashboard backend built with Node.js, Express, PostgreSQL, and Prisma. Covers role-based access control, financial record management, dashboard analytics, and JWT authentication.

---

## Test Admin Credentials

A seeded ADMIN account is available on the live deployment for immediate testing:

```json
{
  "email": "zorvyn@gmail.com",
  "username": "zorvyn",
  "password": "12345678"
}
```

Use these credentials with `POST /api/v1/auth/login` to get an access token with full ADMIN privileges.

---

## Data Persistence

**Database:** PostgreSQL, hosted on [Supabase](https://supabase.com).

**ORM:** Prisma v7 with the `@prisma/adapter-pg` driver.

**Schema management:**
All schema changes are managed through Prisma migrations, tracked in `prisma/migrations/`. The database state is fully reproducible from scratch by running `npx prisma migrate deploy`.

**Models:** `User` and `FinancialRecord` — full schema documented in the Data Model section below.

---

## Tech Stack

| Layer      | Choice                             |
| ---------- | ---------------------------------- |
| Runtime    | Node.js                            |
| Framework  | Express v5                         |
| Database   | PostgreSQL                         |
| ORM        | Prisma v7                          |
| Auth       | JWT (access token + refresh token) |
| Validation | express-validator                  |
| Password   | bcrypt                             |

---

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/zorvyn
CORS_ORIGIN=*
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
```

### 3. Run database migrations

```bash
npx prisma migrate deploy
```

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Start the server

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server runs at `http://localhost:3000`.

---

## Data Model

### User

| Field               | Type       | Notes                            |
| ------------------- | ---------- | -------------------------------- |
| id                  | String     | cuid, primary key                |
| username            | String     | unique                           |
| email               | String     | unique                           |
| fullName            | String?    | optional                         |
| password            | String     | bcrypt hashed, never returned    |
| role                | Role       | VIEWER (default), ANALYST, ADMIN |
| status              | UserStatus | ACTIVE (default), INACTIVE       |
| refreshToken        | String?    | stored for rotation validation   |
| createdAt/updatedAt | DateTime   | auto-managed                     |

### FinancialRecord

| Field               | Type       | Notes                             |
| ------------------- | ---------- | --------------------------------- |
| id                  | String     | cuid, primary key                 |
| amount              | Decimal    |                                   |
| type                | RecordType | INCOME or EXPENSE                 |
| category            | String     |                                   |
| date                | DateTime   |                                   |
| description         | String?    | optional notes                    |
| createdBy           | String     | foreign key → User.id             |
| deletedAt           | DateTime?  | null = active, set = soft deleted |
| createdAt/updatedAt | DateTime   | auto-managed                      |

---

## Role Permissions

| Action                  | VIEWER | ANALYST | ADMIN |
| ----------------------- | ------ | ------- | ----- |
| Register / Login        | yes    | yes     | yes   |
| View own records        | yes    | yes     | yes   |
| View all records        | no     | yes     | yes   |
| Create records          | no     | no      | yes   |
| Update own records      | no     | yes     | yes   |
| Update any record       | no     | no      | yes   |
| Delete records          | no     | no      | yes   |
| View dashboard          | yes\*  | yes     | yes   |
| View / manage all users | no     | no      | yes   |
| Change user role/status | no     | no      | yes   |

> \*VIEWERs see dashboard data scoped to their own records. If they have no records, all dashboard endpoints return empty/zero results — this is intentional, not a bug.

---

## API Reference

Base URL: `/api/v1`

All protected routes require an `Authorization: Bearer <token>` header (or `accessToken` cookie).

### Auth

| Method | Path                  | Auth | Description                                                 |
| ------ | --------------------- | ---- | ----------------------------------------------------------- |
| POST   | `/auth/register`      | No   | Register a new user                                         |
| POST   | `/auth/login`         | No   | Login and receive tokens                                    |
| POST   | `/auth/refresh-token` | No   | Rotate access + refresh token (reads `refreshToken` cookie) |
| POST   | `/auth/logout`        | Yes  | Invalidate refresh token — no body required                 |

**Register body:**

```json
{
  "username": "jane",
  "email": "jane@example.com",
  "password": "secret123",
  "fullName": "Jane Doe"
}
```

**Login body:**

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Login response:**

```json
{
  "statusCode": 200,
  "data": {
    "user": { "id": "...", "username": "jane", "role": "VIEWER", ... },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  },
  "message": "Login successful"
}
```

---

### Financial Records

| Method | Path           | Auth | Role           | Description                                    |
| ------ | -------------- | ---- | -------------- | ---------------------------------------------- |
| GET    | `/records`     | Yes  | Any            | List records (paginated, filtered, searchable) |
| POST   | `/records`     | Yes  | ADMIN          | Create a new record                            |
| PATCH  | `/records/:id` | Yes  | ADMIN, ANALYST | Update a record                                |
| DELETE | `/records/:id` | Yes  | ADMIN          | Soft delete a record                           |

**GET /records — query parameters:**

| Param     | Type   | Description                                                      | Example                 |
| --------- | ------ | ---------------------------------------------------------------- | ----------------------- |
| q         | string | Free-text search across category and description (max 100 chars) | `?q=manage`             |
| page      | number | Page number (default: 1)                                         | `?page=2`               |
| limit     | number | Records per page (default: 10, max: 100)                         | `?limit=25`             |
| type      | string | Filter by `INCOME` or `EXPENSE`                                  | `?type=EXPENSE`         |
| category  | string | Case-insensitive partial match                                   | `?category=food`        |
| startDate | string | ISO date — filter from this date                                 | `?startDate=2025-01-01` |
| endDate   | string | ISO date — filter up to this date                                | `?endDate=2025-03-31`   |

VIEWERs only see their own records. ADMIN and ANALYST see all records.

**GET /records response:**

```json
{
  "statusCode": 200,
  "data": {
    "records": [
      {
        "id": "...",
        "amount": "1500.00",
        "type": "INCOME",
        "category": "Salary",
        "date": "2025-04-01T00:00:00.000Z",
        "description": "April salary",
        "createdBy": "..."
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 10,
      "totalPages": 5,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "message": "Records fetched successfully"
}
```

**POST /records body:**

```json
{
  "amount": 1500.0,
  "type": "INCOME",
  "category": "Salary",
  "date": "2025-04-01",
  "description": "April salary"
}
```

**PATCH /records/:id body** (all fields optional — send only what you want to update):

```json
{
  "amount": 2000.0,
  "category": "Bonus",
  "description": "Q1 bonus"
}
```

---

### Dashboard

All dashboard endpoints require authentication. VIEWERs see data scoped to their own records.

| Method | Path                    | Auth | Description                              |
| ------ | ----------------------- | ---- | ---------------------------------------- |
| GET    | `/dashboard/summary`    | Yes  | Total income, expenses, and net balance  |
| GET    | `/dashboard/categories` | Yes  | Totals grouped by category and type      |
| GET    | `/dashboard/recent`     | Yes  | 10 most recent records                   |
| GET    | `/dashboard/trends`     | Yes  | Monthly income/expense totals (6 months) |

**GET /dashboard/summary response:**

```json
{
  "statusCode": 200,
  "data": {
    "totalIncome": 5000,
    "totalExpenses": 2300,
    "netBalance": 2700
  },
  "message": "Summary fetched successfully"
}
```

---

### Users

| Method | Path                | Auth | Role  | Description                   |
| ------ | ------------------- | ---- | ----- | ----------------------------- |
| GET    | `/users/me`         | Yes  | Any   | Get current user profile      |
| GET    | `/users`            | Yes  | ADMIN | List all users                |
| PATCH  | `/users/:id/role`   | Yes  | ADMIN | Change a user's role          |
| PATCH  | `/users/:id/status` | Yes  | ADMIN | Activate or deactivate a user |

**PATCH /users/:id/role body:**

```json
{ "role": "ANALYST" }
```

**PATCH /users/:id/status body:**

```json
{ "status": "INACTIVE" }
```

---

## Error Responses

All errors follow a consistent shape:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Record not found",
  "errors": []
}
```

Validation errors populate the `errors` array with field-level details.

---

## Assumptions

1. **New users default to VIEWER** — the assignment does not specify a default role. VIEWER is the safest choice (principle of least privilege) — new users get read-only access until an ADMIN explicitly promotes them.

2. **ANALYST is read-only for record creation** — the assignment describes Analyst as "read + insights". This was interpreted as no create permission. ANALYSTs can read all records and update their own, but cannot create new ones.

3. **Soft delete applies to records only, not users** — users are never deleted. Removing access is done by setting `status: INACTIVE`, which blocks login. The user's records remain intact and linked in the database.

4. **Soft-deleted records are excluded everywhere** — once a record is deleted, it does not appear in any listing, search result, dashboard summary, category totals, recent activity, or monthly trends. It is treated as non-existent from the API's perspective.

5. **Generic auth error messages** — login always returns "Invalid credentials" regardless of whether the email doesn't exist or the password is wrong. Distinguishing between the two would allow an attacker to enumerate valid emails.

6. **ADMIN role must be assigned manually in the database** — there is no API endpoint to register as or self-promote to ADMIN. The first ADMIN must be set directly in the database (`UPDATE "User" SET role = 'ADMIN' WHERE email = '...'`). After that, an ADMIN can promote other users via `PATCH /users/:id/role`.

---

## Project Structure

```
src/
  app.js                  # Express setup, CORS, middleware, routers
  index.js                # Server entry point
  constants/              # All magic values (roles, status, pagination limits, etc.)
  controllers/            # Request/response layer — thin, delegates to services
  services/               # Business logic and database queries
  middlewares/            # verifyJWT, restrictTo, validate
  validators/             # express-validator chains per resource
  routes/                 # Route definitions
  utils/                  # ApiError, ApiResponse, asyncHandler
  db/
    prisma.js             # Prisma singleton
  generated/
    prisma/               # Prisma client output (auto-generated)
prisma/
  schema.prisma           # Database schema and enums
  migrations/             # Migration history
```

---

## Design Decisions and Tradeoffs

### Soft Delete

Records are never permanently removed. `DELETE /records/:id` sets `deletedAt` to the current timestamp. All queries filter `deletedAt: null`. This preserves an audit trail and is realistic for financial data.

### JWT with Refresh Token Rotation

Access tokens expire in 15 minutes (configurable). Refresh tokens rotate on every use — each refresh invalidates the previous token and issues a new one. Tokens are stored in httpOnly cookies for browser clients and also returned in the response body for non-browser API clients.

### Scoped Dashboard for VIEWERs

VIEWERs only ever see their own records. This applies to all dashboard endpoints — summary, categories, recent activity, and trends all filter by `createdBy = userId` for VIEWER role. Empty results are expected if the VIEWER has no records.

### ANALYST Update Scope

ANALYSTs can update records but only their own. ADMINs can update any record. This is enforced at the service layer, not just the route level.

### Offset Pagination

Chosen over cursor pagination for simplicity and support for random page access. `totalPages`, `hasNextPage`, and `hasPrevPage` are included in every paginated response. Max limit is capped at 100 to prevent large data dumps.

### Search

Free-text search via `?q=` matches against both `category` and `description` fields using a case-insensitive partial match (`ILIKE` in PostgreSQL). It stacks with all existing filters — `?q=rent&type=EXPENSE&startDate=2026-01-01` works as expected.

### Password Handling

Prisma has no lifecycle hooks (unlike Mongoose). Password hashing is done explicitly in `auth.service.js` before the database call. The `password` field is never included in Prisma `select` clauses — it is never returned to the client.

### No `asyncHandler` in Services

`asyncHandler` is an Express-specific wrapper that forwards errors to the global error handler via `next(err)`. Services are plain async functions — they throw `ApiError` directly, and the controller's `asyncHandler` catches it.

### Rate Limiting — Not Implemented

Rate limiting was considered but intentionally left out. This is an assignment project with no public-facing traffic or real users — adding rate limiting would be a cosmetic inclusion with no practical benefit. In a production system, rate limiting would be applied on auth endpoints (login, register) to prevent brute force attacks, and on general API routes to prevent abuse.
