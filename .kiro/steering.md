# Steering Rules for Finance Backend

## Code Style & Conventions

- This project uses **plain CommonJS** (`require`/`module.exports`). Do NOT convert to ES modules or TypeScript.
- All files use `const` for imports and fixed references, `let`/`var` for mutable values. No class-based patterns.
- Route handlers follow the pattern: middleware chain → try/catch → response. Keep this consistent.
- Database queries use the helper functions from `src/models/database.js`: `query(sql, params)`, `run(sql, params)`, `getOne(sql, params)`. Do NOT use `db.run()` or `db.prepare()` directly.
- After any `run()` call that modifies data, the `persist()` function is called automatically (it's inside `run()`). Do NOT call `persist()` manually.
- All IDs are UUIDs generated with `uuid.v4()`. Do NOT use auto-increment or any other ID strategy.
- Dates are stored as `YYYY-MM-DD` strings. Timestamps are `datetime('now')` in SQLite.

## Express v5 Warning

This project uses **Express v5**. Key differences from v4:
- Wildcard catch-all routes use `*path` not `*` (e.g., `app.use("/api/*path", handler)`)
- `req.query` values may differ in parsing behavior
- Do NOT downgrade to Express v4 or change the wildcard syntax

## Database (sql.js)

- `sql.js` is a **pure JavaScript** SQLite implementation. It loads the entire DB into memory and writes to disk via `persist()`.
- The `query()` helper uses `prepare → bind → step → getAsObject` internally. Parameters are passed as arrays: `query("SELECT * FROM x WHERE id = ?", [id])`.
- For `LIKE` queries, each `?` placeholder needs its own parameter. Example: `"(col1 LIKE ? OR col2 LIKE ?)"` needs TWO parameters: `["%term%", "%term%"]`.
- Schema changes require careful handling — there's no migration system. If you add columns, update the CREATE TABLE in `database.js`.

## Middleware Architecture

- `authenticate` (in auth.js): Verifies JWT, attaches `req.user` with `{id, email, name, role, status}`. Returns 401/403.
- `authorize(...roles)` (in auth.js): Factory function. Checks `req.user.role` against allowed roles. Returns 403 if not authorized.
- `validate(schema)` (in validate.js): Factory function. Validates `req.body` against a schema object. Returns 400 with `{error, details: [...]}`.
- Middleware order on routes is always: `authenticate` → `authorize(roles)` → `validate(schema)` → handler.

## RBAC Rules (Do NOT Change Without Updating Tests)

The access control matrix is a core requirement of the assignment. If you modify which roles can access which endpoints:
1. Update the `authorize()` calls in the route file
2. Update the permissions matrix in `public/index.html`
3. Update the corresponding tests in `tests/run.js`
4. Update the table in `.kiro/product.md`

## Testing

- Tests are in `tests/run.js` — a single self-contained file that starts its own Express server on port 3001.
- Tests use a separate database via `process.env.DB_PATH` pointing to `data/test.db` (cleaned up after run).
- The test file does NOT use any test framework — it's plain `fetch()` + custom `assert()`.
- Run with `npm test` or `node tests/run.js`.
- Current count: **74 tests, all passing**. If you add endpoints, add corresponding tests.

## Seed Data

- `src/utils/seed.js` runs once on first startup (checks if users table is empty).
- Creates 3 users (admin/analyst/viewer) all with password `password123`.
- Creates ~42 financial records across 6 months of 2026 with realistic amounts.
- Do NOT change the demo credentials — they're referenced in the test UI, API docs endpoint, and README.

## File Organization Rules

- One route file per resource: `auth.js`, `users.js`, `records.js`, `dashboard.js`.
- New routes should get their own file in `src/routes/` and be mounted in `server.js`.
- Shared logic goes in `src/utils/`. Database logic stays in `src/models/`.
- The `public/` directory is for the test UI only — do not add build tooling or frameworks.

## When Adding New Features

1. Add the route handler in the appropriate `src/routes/` file
2. Apply proper middleware: `authenticate`, `authorize()`, `validate()` as needed
3. Mount in `server.js` if it's a new route file
4. Add test cases in `tests/run.js`
5. Update the API docs object in `server.js` (`GET /api/docs` handler)
6. Update the permissions table in `.kiro/product.md` if RBAC is involved
7. Update `README.md`

## Do NOT

- Do NOT add a frontend framework (React, Vue, etc.) — this is a backend project
- Do NOT switch to a different database without strong justification
- Do NOT add an ORM (Sequelize, Prisma, etc.) — raw SQL is intentional for the assessment
- Do NOT remove the test UI (`public/index.html`) — it's used for manual verification
- Do NOT change the port from 3000 without updating all references
- Do NOT introduce breaking changes to existing API response formats
