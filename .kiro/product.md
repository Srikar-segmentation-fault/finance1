# Finance Data Processing and Access Control Backend

## Project Overview

This is a **backend-only** Node.js + Express + SQLite API for a finance dashboard system. It was built for a backend developer internship assessment. The system manages financial records (income/expense entries), users with role-based access control, and provides dashboard analytics APIs.

**This is NOT a frontend project.** The `public/index.html` is only a minimal test UI for manually verifying API endpoints — it is not the product. The product is the REST API.

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Runtime | Node.js (v18+) | No TypeScript, plain CommonJS |
| Framework | Express.js v5 | Note: v5 uses `*path` not `*` for wildcards |
| Database | SQLite via `sql.js` | Pure JS SQLite, zero native deps. Persists to `data/finance.db` |
| Auth | JWT via `jsonwebtoken` | 24h expiry, Bearer token scheme |
| Password | `bcryptjs` | 10 rounds salt |
| IDs | `uuid` v4 | All primary keys are UUIDs |
| Rate Limit | `express-rate-limit` | 200 req / 15 min window |

## Architecture

```
src/
├── server.js                  # Express app setup, route mounting, error handling
├── models/
│   └── database.js            # SQLite init, schema creation, query/run/getOne helpers
├── middleware/
│   ├── auth.js                # authenticate() middleware, authorize(...roles) factory, JWT generation
│   └── validate.js            # validate(schema) middleware factory, predefined schemas
├── routes/
│   ├── auth.js                # POST /register, POST /login, GET /me
│   ├── users.js               # GET/POST/PATCH/DELETE /users (admin only)
│   ├── records.js             # GET/POST/PUT/DELETE /records (role-dependent)
│   └── dashboard.js           # GET /summary, /category-breakdown, /monthly-trends, /weekly-trends, /recent-activity
├── utils/
│   └── seed.js                # Creates 3 demo users + ~42 sample financial records
tests/
└── run.js                     # 74 integration tests, self-contained (spins up server on port 3001)
public/
└── index.html                 # Test UI (not the product, just for manual API testing)
```

## Database Schema

Two tables in SQLite:

### users
| Column | Type | Constraints |
|---|---|---|
| id | TEXT | PRIMARY KEY, UUID |
| email | TEXT | UNIQUE, NOT NULL |
| password | TEXT | bcrypt hash, NOT NULL |
| name | TEXT | NOT NULL |
| role | TEXT | CHECK('admin','analyst','viewer'), DEFAULT 'viewer' |
| status | TEXT | CHECK('active','inactive'), DEFAULT 'active' |
| created_at | TEXT | datetime default |
| updated_at | TEXT | datetime default |

### financial_records
| Column | Type | Constraints |
|---|---|---|
| id | TEXT | PRIMARY KEY, UUID |
| user_id | TEXT | FK → users.id |
| amount | REAL | NOT NULL |
| type | TEXT | CHECK('income','expense'), NOT NULL |
| category | TEXT | NOT NULL, free-form string |
| date | TEXT | NOT NULL, YYYY-MM-DD format |
| description | TEXT | nullable |
| is_deleted | INTEGER | 0/1, soft delete flag, DEFAULT 0 |
| created_at | TEXT | datetime default |
| updated_at | TEXT | datetime default |

Indexes on: `user_id`, `type`, `category`, `date`.

## Role-Based Access Control

Three roles with cascading permissions:

| Endpoint | Admin | Analyst | Viewer |
|---|---|---|---|
| `GET /dashboard/summary` | ✓ | ✓ | ✓ |
| `GET /dashboard/recent-activity` | ✓ | ✓ | ✓ |
| `GET /records` (list/filter) | ✓ | ✓ | ✓ |
| `GET /records/:id` | ✓ | ✓ | ✓ |
| `GET /dashboard/category-breakdown` | ✓ | ✓ | ✗ |
| `GET /dashboard/monthly-trends` | ✓ | ✓ | ✗ |
| `GET /dashboard/weekly-trends` | ✓ | ✓ | ✗ |
| `POST /records` | ✓ | ✗ | ✗ |
| `PUT /records/:id` | ✓ | ✗ | ✗ |
| `DELETE /records/:id` | ✓ | ✗ | ✗ |
| `GET/POST/PATCH/DELETE /users` | ✓ | ✗ | ✗ |

RBAC is enforced via `authorize(...roles)` middleware in `src/middleware/auth.js`.

## API Endpoints (Complete)

### Auth (public)
- `POST /api/auth/register` — body: `{email, password, name, role?}`
- `POST /api/auth/login` — body: `{email, password}` → returns `{token, user}`
- `GET /api/auth/me` — requires Bearer token

### Records (authenticated)
- `GET /api/records` — query: `type, category, date_from, date_to, search, page, limit, sort_by, sort_order`
- `GET /api/records/:id`
- `POST /api/records` — admin only, body: `{amount, type, category, date, description?}`
- `PUT /api/records/:id` — admin only, partial update
- `DELETE /api/records/:id` — admin only, soft delete (sets is_deleted=1)

### Dashboard (authenticated)
- `GET /api/dashboard/summary` — all roles
- `GET /api/dashboard/category-breakdown` — admin/analyst, optional `?type=` filter
- `GET /api/dashboard/monthly-trends` — admin/analyst, optional `?year=` filter
- `GET /api/dashboard/weekly-trends` — admin/analyst
- `GET /api/dashboard/recent-activity` — all roles, optional `?limit=` (default 10, max 50)

### Users (admin only)
- `GET /api/users` — query: `status, role, page, limit`
- `GET /api/users/:id`
- `POST /api/users` — body: `{email, password, name, role?}`
- `PATCH /api/users/:id` — body: `{name?, role?, status?}`
- `DELETE /api/users/:id` — soft delete (sets status='inactive'), cannot delete self

### Utility
- `GET /api/health` — returns `{status: "ok", timestamp}`
- `GET /api/docs` — returns full endpoint documentation as JSON

## Demo Credentials (seeded on first run)
- **Admin:** admin@finance.com / password123
- **Analyst:** analyst@finance.com / password123
- **Viewer:** viewer@finance.com / password123

## How to Run

```bash
npm install
npm start          # Starts on port 3000
npm test           # Runs 74 integration tests on port 3001
```

No database setup required — SQLite auto-creates `data/finance.db` on first run and seeds demo data.

## Key Design Decisions

1. **sql.js over better-sqlite3**: Pure JS, no native compilation needed. Trade-off: slightly slower, but zero-config.
2. **Soft delete everywhere**: Records use `is_deleted` flag, users use `status: 'inactive'`. No hard deletes.
3. **Free-form categories**: No categories table — stored as plain strings on records. Simpler but no referential integrity.
4. **All records visible to all authenticated users**: Not scoped by user. In production, might scope by org/team.
5. **Open registration**: Anyone can register. Default role is 'viewer'.
6. **Express v5**: Uses latest Express. Wildcard routes use `*path` syntax, not `*`.
7. **No refresh tokens**: JWT expires in 24h with no renewal mechanism.

## Error Response Format

All errors follow this structure:
```json
{
  "error": "Human-readable error message",
  "message": "Additional context (optional)",
  "details": ["field-level validation errors (optional)"]
}
```

HTTP status codes used: 200, 201, 400, 401, 403, 404, 409, 500.

## Known Limitations / Improvement Areas

- No rate limiting per-user (currently global only)
- No password reset or email verification
- No audit logging (who changed what, when)
- No transaction support for multi-step operations
- Test UI is basic vanilla HTML — not a production frontend
- No API versioning (e.g., /api/v1/)
- Weekly trends endpoint is less refined than monthly
