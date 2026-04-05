# Feature Backlog & Improvement Tasks

These are structured tasks the agent can pick up to improve the project. Ordered by impact for the assessment.

---

## Task 1: Add Audit Logging

**Priority:** High  
**Why:** Shows "additional thoughtfulness" in the evaluation criteria.

**Requirements:**
- Create a new table `audit_logs` with columns: `id`, `user_id`, `action` (CREATE/UPDATE/DELETE), `resource_type` (record/user), `resource_id`, `details` (JSON string of what changed), `timestamp`
- Log every write operation (create, update, delete) on records and users
- Add `GET /api/audit-logs` endpoint (admin only) with pagination and filters by `resource_type`, `user_id`, `action`
- Add to test suite

**Files to modify:** `src/models/database.js` (schema), new `src/routes/audit.js`, `src/server.js` (mount), `src/routes/records.js`, `src/routes/users.js` (add logging calls)

---

## Task 2: Add Pagination Headers

**Priority:** Medium  
**Why:** Industry-standard practice, shows API design maturity.

**Requirements:**
- On all paginated endpoints (`GET /records`, `GET /users`), add response headers:
  - `X-Total-Count`: total items
  - `X-Page`: current page
  - `X-Per-Page`: items per page
  - `X-Total-Pages`: total pages
- Keep the existing JSON pagination object too (backward compatible)

**Files to modify:** `src/routes/records.js`, `src/routes/users.js`

---

## Task 3: Add Password Change Endpoint

**Priority:** Medium  
**Why:** Realistic feature for user management.

**Requirements:**
- `PATCH /api/auth/password` — authenticated, any role
- Body: `{current_password, new_password}`
- Validate current password before changing
- New password must be 6+ characters
- Add test cases

**Files to modify:** `src/routes/auth.js`, `tests/run.js`

---

## Task 4: Add Export Endpoint

**Priority:** Medium  
**Why:** Shows practical thinking about data access.

**Requirements:**
- `GET /api/records/export?format=csv` — admin/analyst
- Returns financial records as CSV download (Content-Type: text/csv, Content-Disposition: attachment)
- Respect the same filters as the list endpoint (type, category, date_from, date_to)
- Do NOT add any npm packages — generate CSV manually

**Files to modify:** `src/routes/records.js`

---

## Task 5: Add Request Logging Middleware

**Priority:** Low  
**Why:** Good practice, helps with debugging.

**Requirements:**
- Log each request: `[timestamp] METHOD /path → STATUS (duration ms)`
- Only log API routes, not static files
- Use `console.log`, no external logging library needed
- Add as middleware in `server.js` before route mounting

**Files to modify:** `src/server.js`

---

## Task 6: Add Year-over-Year Comparison API

**Priority:** Low  
**Why:** Enhances analytics depth.

**Requirements:**
- `GET /api/dashboard/yoy-comparison?year1=2025&year2=2026` — admin/analyst
- Returns monthly comparison: `[{month: "01", year1_income, year1_expense, year2_income, year2_expense, income_change_pct, expense_change_pct}]`
- Add test cases

**Files to modify:** `src/routes/dashboard.js`, `tests/run.js`

---

## Task 7: Improve Error Messages

**Priority:** Low  
**Why:** Polish for the "validation and reliability" evaluation criterion.

**Requirements:**
- In `src/middleware/validate.js`, make error messages more specific:
  - "email must be a valid email address" instead of "email has invalid format"
  - "date must be in YYYY-MM-DD format" instead of "date has invalid format"
  - "amount must be a positive number greater than 0" instead of "amount must be at least 0.01"
- Review all error responses in route handlers for consistency

**Files to modify:** `src/middleware/validate.js`, review all route files
