# AGENTS.md — AI Agent Instructions

## Project Summary

Finance Data Processing and Access Control Backend. Node.js + Express v5 + SQLite (sql.js). REST API with JWT auth and role-based access control (admin/analyst/viewer). Built for a backend developer internship assessment.

## Quick Start

```bash
npm install
npm start     # http://localhost:3000
npm test      # 74 integration tests
```

## Critical Context

1. **Express v5** — wildcards use `*path` not `*`. Do not change.
2. **sql.js** — pure JS SQLite. DB helpers are in `src/models/database.js`. Use `query()`, `run()`, `getOne()` — never raw `db.prepare()`.
3. **No ORM** — raw SQL is intentional. Do not add Sequelize/Prisma/Knex.
4. **CommonJS** — `require()`/`module.exports`. No ES modules. No TypeScript.
5. **Tests** — `tests/run.js` is a standalone integration suite. No framework. Run with `npm test`. Always verify tests pass after changes.

## File Map

| File | Purpose |
|---|---|
| `src/server.js` | App entry, route mounting, middleware setup |
| `src/models/database.js` | SQLite schema, init, query helpers |
| `src/middleware/auth.js` | JWT verify (`authenticate`), role check (`authorize`) |
| `src/middleware/validate.js` | Input validation middleware factory |
| `src/routes/auth.js` | Register, login, /me |
| `src/routes/users.js` | User CRUD (admin only) |
| `src/routes/records.js` | Financial records CRUD + filtering |
| `src/routes/dashboard.js` | Analytics: summary, breakdowns, trends |
| `src/utils/seed.js` | Demo data seeder (runs once) |
| `tests/run.js` | 74 integration tests |
| `public/index.html` | Manual test UI (not the product) |

## RBAC Summary

- **Viewer**: read summary, read records, read recent activity
- **Analyst**: everything viewer can + category breakdown, monthly/weekly trends
- **Admin**: everything + create/update/delete records + manage users

## Before Submitting Changes

1. Run `npm test` — all 74 tests must pass
2. Verify no `require()` of missing modules
3. Check that new endpoints have proper `authenticate` + `authorize()` middleware
4. Update `GET /api/docs` handler in `server.js` if endpoints changed
5. Update `README.md` if user-facing behavior changed

## Improvement Opportunities

See `.kiro/backlog.md` for a prioritized list of enhancements. Top priorities:
- Audit logging (demonstrates additional thoughtfulness)
- Pagination headers (shows API design maturity)
- CSV export endpoint (practical data access feature)
