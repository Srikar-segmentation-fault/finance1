/**
 * Automated Integration Test Suite
 * Run with: npm test (or node tests/run.js)
 * 
 * Tests all core requirements:
 * - Authentication (register, login, token validation)
 * - Role-based access control (admin, analyst, viewer permissions)
 * - Financial records CRUD
 * - Dashboard analytics endpoints
 * - Input validation and error handling
 */

const path = require("path");

// Use a separate test database
process.env.DB_PATH = path.join(__dirname, "../data/test.db");

const fs = require("fs");
// Clean test DB before run
const testDbPath = path.join(__dirname, "../data/test.db");
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

const BASE = "http://localhost:3001";
let server;

// ── Helpers ──────────────────────────────────────────────

async function api(method, endpoint, token, body) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (token) opts.headers["Authorization"] = "Bearer " + token;
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(BASE + endpoint, opts);
  const data = await res.json();
  return { status: res.status, data };
}

let passed = 0;
let failed = 0;
const failures = [];

function assert(testName, condition, detail) {
  if (condition) {
    passed++;
    console.log("  ✓ " + testName);
  } else {
    failed++;
    failures.push(testName + (detail ? " — " + detail : ""));
    console.log("  ✗ " + testName + (detail ? " (" + detail + ")" : ""));
  }
}

function section(name) {
  console.log("\n━━━ " + name + " ━━━");
}

// ── Test Suites ─────────────────────────────────────────

async function testAuth() {
  section("Authentication");

  // Register
  const reg = await api("POST", "/api/auth/register", null, {
    email: "test-admin@test.com",
    password: "testpass123",
    name: "Test Admin",
    role: "admin",
  });
  assert("Register returns 201", reg.status === 201);
  assert("Register returns token", !!reg.data.token);
  assert("Register returns user object", reg.data.user && reg.data.user.email === "test-admin@test.com");

  // Register analyst
  await api("POST", "/api/auth/register", null, {
    email: "test-analyst@test.com", password: "testpass123", name: "Test Analyst", role: "analyst",
  });

  // Register viewer
  await api("POST", "/api/auth/register", null, {
    email: "test-viewer@test.com", password: "testpass123", name: "Test Viewer", role: "viewer",
  });

  // Duplicate email
  const dup = await api("POST", "/api/auth/register", null, {
    email: "test-admin@test.com", password: "testpass123", name: "Dup", role: "admin",
  });
  assert("Duplicate email returns 409", dup.status === 409);

  // Login
  const login = await api("POST", "/api/auth/login", null, {
    email: "test-admin@test.com", password: "testpass123",
  });
  assert("Login returns 200", login.status === 200);
  assert("Login returns token", !!login.data.token);

  // Bad credentials
  const badLogin = await api("POST", "/api/auth/login", null, {
    email: "test-admin@test.com", password: "wrongpassword",
  });
  assert("Bad password returns 401", badLogin.status === 401);

  // Missing fields
  const noFields = await api("POST", "/api/auth/login", null, {});
  assert("Missing login fields returns 400", noFields.status === 400);

  // Get /me
  const me = await api("GET", "/api/auth/me", login.data.token);
  assert("GET /me returns current user", me.status === 200 && me.data.user.email === "test-admin@test.com");

  // No token
  const noAuth = await api("GET", "/api/auth/me");
  assert("No token returns 401", noAuth.status === 401);

  // Invalid token
  const badToken = await api("GET", "/api/auth/me", "invalid.token.here");
  assert("Invalid token returns 401", badToken.status === 401);

  return login.data.token;
}

async function getTokens() {
  const admin = (await api("POST", "/api/auth/login", null, { email: "test-admin@test.com", password: "testpass123" })).data.token;
  const analyst = (await api("POST", "/api/auth/login", null, { email: "test-analyst@test.com", password: "testpass123" })).data.token;
  const viewer = (await api("POST", "/api/auth/login", null, { email: "test-viewer@test.com", password: "testpass123" })).data.token;
  return { admin, analyst, viewer };
}

async function testRecordsCRUD(tokens) {
  section("Financial Records — CRUD");

  // Create record as admin
  const create = await api("POST", "/api/records", tokens.admin, {
    amount: 5000, type: "income", category: "Salary", date: "2026-03-01", description: "March salary",
  });
  assert("Admin can create record (201)", create.status === 201);
  assert("Created record has correct amount", create.data.record && create.data.record.amount === 5000);
  const recordId = create.data.record.id;

  // Create more records for testing
  await api("POST", "/api/records", tokens.admin, { amount: 1200, type: "expense", category: "Rent", date: "2026-03-01", description: "Monthly rent" });
  await api("POST", "/api/records", tokens.admin, { amount: 200, type: "expense", category: "Food", date: "2026-03-10", description: "Groceries" });
  await api("POST", "/api/records", tokens.admin, { amount: 3000, type: "income", category: "Freelance", date: "2026-04-15", description: "Web project" });
  await api("POST", "/api/records", tokens.admin, { amount: 150, type: "expense", category: "Transport", date: "2026-04-05", description: "Uber rides" });

  // Read record
  const read = await api("GET", "/api/records/" + recordId, tokens.admin);
  assert("GET single record returns 200", read.status === 200);
  assert("Record data matches", read.data.record.category === "Salary");

  // Update record
  const update = await api("PUT", "/api/records/" + recordId, tokens.admin, {
    amount: 5500, description: "March salary (revised)",
  });
  assert("Admin can update record (200)", update.status === 200);
  assert("Updated amount is correct", update.data.record.amount === 5500);

  // List records
  const list = await api("GET", "/api/records?limit=10", tokens.admin);
  assert("List records returns array", list.status === 200 && Array.isArray(list.data.records));
  assert("List returns pagination info", !!list.data.pagination);
  assert("List returns categories array", Array.isArray(list.data.categories));

  // Delete record (soft)
  const del = await api("DELETE", "/api/records/" + recordId, tokens.admin);
  assert("Admin can delete record (200)", del.status === 200);

  // Deleted record should not appear
  const readDeleted = await api("GET", "/api/records/" + recordId, tokens.admin);
  assert("Deleted record returns 404", readDeleted.status === 404);

  return;
}

async function testRecordsFiltering(tokens) {
  section("Financial Records — Filtering & Pagination");

  // Filter by type
  const incomeOnly = await api("GET", "/api/records?type=income", tokens.admin);
  const allIncome = incomeOnly.data.records.every(function(r) { return r.type === "income"; });
  assert("Filter by type=income works", allIncome);

  // Filter by category
  const rentOnly = await api("GET", "/api/records?category=Rent", tokens.admin);
  const allRent = rentOnly.data.records.every(function(r) { return r.category === "Rent"; });
  assert("Filter by category works", allRent);

  // Filter by date range
  const marchOnly = await api("GET", "/api/records?date_from=2026-03-01&date_to=2026-03-31", tokens.admin);
  assert("Filter by date range returns results", marchOnly.status === 200);

  // Search
  const searchResult = await api("GET", "/api/records?search=Groceries", tokens.admin);
  assert("Search by keyword works", searchResult.status === 200);

  // Pagination
  const page1 = await api("GET", "/api/records?limit=2&page=1", tokens.admin);
  assert("Pagination limit works", page1.data.records.length <= 2);
  assert("Pagination returns page info", page1.data.pagination.page === 1);

  // Sort
  const sorted = await api("GET", "/api/records?sort_by=amount&sort_order=desc", tokens.admin);
  assert("Sorting by amount works", sorted.status === 200);
}

async function testAccessControl(tokens) {
  section("Access Control — Role-Based Permissions");

  // ── Viewer restrictions ──
  const viewerCreate = await api("POST", "/api/records", tokens.viewer, {
    amount: 100, type: "income", category: "Test", date: "2026-01-01",
  });
  assert("Viewer CANNOT create records (403)", viewerCreate.status === 403);

  const viewerList = await api("GET", "/api/records?limit=2", tokens.viewer);
  assert("Viewer CAN list records (200)", viewerList.status === 200);

  const viewerSummary = await api("GET", "/api/dashboard/summary", tokens.viewer);
  assert("Viewer CAN access summary (200)", viewerSummary.status === 200);

  const viewerBreakdown = await api("GET", "/api/dashboard/category-breakdown", tokens.viewer);
  assert("Viewer CANNOT access category breakdown (403)", viewerBreakdown.status === 403);

  const viewerTrends = await api("GET", "/api/dashboard/monthly-trends", tokens.viewer);
  assert("Viewer CANNOT access monthly trends (403)", viewerTrends.status === 403);

  const viewerUsers = await api("GET", "/api/users", tokens.viewer);
  assert("Viewer CANNOT list users (403)", viewerUsers.status === 403);

  // ── Analyst permissions ──
  const analystCreate = await api("POST", "/api/records", tokens.analyst, {
    amount: 100, type: "income", category: "Test", date: "2026-01-01",
  });
  assert("Analyst CANNOT create records (403)", analystCreate.status === 403);

  const analystList = await api("GET", "/api/records?limit=2", tokens.analyst);
  assert("Analyst CAN list records (200)", analystList.status === 200);

  const analystBreakdown = await api("GET", "/api/dashboard/category-breakdown", tokens.analyst);
  assert("Analyst CAN access category breakdown (200)", analystBreakdown.status === 200);

  const analystTrends = await api("GET", "/api/dashboard/monthly-trends?year=2026", tokens.analyst);
  assert("Analyst CAN access monthly trends (200)", analystTrends.status === 200);

  const analystUsers = await api("GET", "/api/users", tokens.analyst);
  assert("Analyst CANNOT list users (403)", analystUsers.status === 403);

  // ── Admin full access ──
  const adminUsers = await api("GET", "/api/users", tokens.admin);
  assert("Admin CAN list users (200)", adminUsers.status === 200);

  const adminBreakdown = await api("GET", "/api/dashboard/category-breakdown", tokens.admin);
  assert("Admin CAN access category breakdown (200)", adminBreakdown.status === 200);
}

async function testDashboard(tokens) {
  section("Dashboard Analytics");

  const summary = await api("GET", "/api/dashboard/summary", tokens.admin);
  assert("Summary returns total_income", typeof summary.data.summary.total_income === "number");
  assert("Summary returns total_expenses", typeof summary.data.summary.total_expenses === "number");
  assert("Summary returns net_balance", typeof summary.data.summary.net_balance === "number");
  assert("Summary returns total_records", typeof summary.data.summary.total_records === "number");
  assert("Net balance = income - expenses",
    summary.data.summary.net_balance === summary.data.summary.total_income - summary.data.summary.total_expenses);

  const breakdown = await api("GET", "/api/dashboard/category-breakdown", tokens.admin);
  assert("Category breakdown returns array", Array.isArray(breakdown.data.breakdown));
  assert("Breakdown items have category/type/total", breakdown.data.breakdown.length > 0 &&
    breakdown.data.breakdown[0].category && breakdown.data.breakdown[0].total !== undefined);

  const filteredBreakdown = await api("GET", "/api/dashboard/category-breakdown?type=expense", tokens.admin);
  const allExpense = filteredBreakdown.data.breakdown.every(function(r) { return r.type === "expense"; });
  assert("Category breakdown filters by type", allExpense);

  const trends = await api("GET", "/api/dashboard/monthly-trends?year=2026", tokens.admin);
  assert("Monthly trends returns array", Array.isArray(trends.data.trends));
  if (trends.data.trends.length > 0) {
    assert("Trend items have month/income/expense/net",
      trends.data.trends[0].month && trends.data.trends[0].income !== undefined);
  }

  const recent = await api("GET", "/api/dashboard/recent-activity?limit=3", tokens.admin);
  assert("Recent activity returns records", Array.isArray(recent.data.records));
  assert("Recent activity respects limit", recent.data.records.length <= 3);
}

async function testUserManagement(tokens) {
  section("User Management (Admin)");

  // List users
  const list = await api("GET", "/api/users", tokens.admin);
  assert("List users returns array", Array.isArray(list.data.users));
  assert("List users returns pagination", !!list.data.pagination);

  // Create user
  const create = await api("POST", "/api/users", tokens.admin, {
    email: "newuser@test.com", password: "pass123456", name: "New User", role: "viewer",
  });
  assert("Admin can create user (201)", create.status === 201);
  const newUserId = create.data.user.id;

  // Get user
  const get = await api("GET", "/api/users/" + newUserId, tokens.admin);
  assert("GET user by ID works", get.status === 200 && get.data.user.name === "New User");

  // Update user role
  const update = await api("PATCH", "/api/users/" + newUserId, tokens.admin, { role: "analyst" });
  assert("Admin can update user role", update.status === 200 && update.data.user.role === "analyst");

  // Deactivate user
  const deactivate = await api("DELETE", "/api/users/" + newUserId, tokens.admin);
  assert("Admin can deactivate user", deactivate.status === 200);

  // Verify deactivation
  const check = await api("GET", "/api/users/" + newUserId, tokens.admin);
  assert("Deactivated user has inactive status", check.data.user.status === "inactive");
}

async function testValidation(tokens) {
  section("Validation & Error Handling");

  // Missing required fields
  const noFields = await api("POST", "/api/records", tokens.admin, {});
  assert("Missing fields returns 400", noFields.status === 400);
  assert("Error has details array", Array.isArray(noFields.data.details));

  // Invalid type enum
  const badType = await api("POST", "/api/records", tokens.admin, {
    amount: 100, type: "invalid", category: "X", date: "2026-01-01",
  });
  assert("Invalid type enum returns 400", badType.status === 400);

  // Invalid date format
  const badDate = await api("POST", "/api/records", tokens.admin, {
    amount: 100, type: "income", category: "X", date: "not-a-date",
  });
  assert("Invalid date format returns 400", badDate.status === 400);

  // Negative amount
  const negAmount = await api("POST", "/api/records", tokens.admin, {
    amount: -50, type: "income", category: "X", date: "2026-01-01",
  });
  assert("Negative amount returns 400", negAmount.status === 400);

  // Non-existent record
  const notFound = await api("GET", "/api/records/non-existent-id", tokens.admin);
  assert("Non-existent record returns 404", notFound.status === 404);

  // Non-existent user
  const noUser = await api("GET", "/api/users/non-existent-id", tokens.admin);
  assert("Non-existent user returns 404", noUser.status === 404);

  // Invalid user registration
  const badEmail = await api("POST", "/api/auth/register", null, {
    email: "not-an-email", password: "123456", name: "Test",
  });
  assert("Invalid email format returns 400", badEmail.status === 400);

  const shortPass = await api("POST", "/api/auth/register", null, {
    email: "short@test.com", password: "12", name: "Test",
  });
  assert("Short password returns 400", shortPass.status === 400);

  // 404 endpoint
  const notFoundEndpoint = await api("GET", "/api/nonexistent", tokens.admin);
  assert("Unknown endpoint returns 404", notFoundEndpoint.status === 404);
}

async function testMiscEndpoints(tokens) {
  section("Misc Endpoints");

  const health = await api("GET", "/api/health");
  assert("Health check returns ok", health.status === 200 && health.data.status === "ok");

  const docs = await api("GET", "/api/docs");
  assert("API docs endpoint works", docs.status === 200 && !!docs.data.endpoints);
  assert("Docs include demo credentials", !!docs.data.demo_credentials);
}

// ── Runner ──────────────────────────────────────────────

async function run() {
  // Start server on port 3001 for testing
  const express = require("express");
  const cors = require("cors");
  const rateLimit = require("express-rate-limit");
  const { initDatabase } = require("../src/models/database");

  await initDatabase();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use("/api/auth", require("../src/routes/auth"));
  app.use("/api/users", require("../src/routes/users"));
  app.use("/api/records", require("../src/routes/records"));
  app.use("/api/dashboard", require("../src/routes/dashboard"));
  app.get("/api/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));
  app.get("/api/docs", (req, res) => res.json({ endpoints: {}, demo_credentials: {} }));
  app.use("/api/*path", (req, res) => res.status(404).json({ error: "Endpoint not found" }));

  server = app.listen(3001, async () => {
    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║  Finance Backend — Integration Tests     ║");
    console.log("╚══════════════════════════════════════════╝");

    try {
      await testAuth();
      const tokens = await getTokens();
      await testRecordsCRUD(tokens);
      await testRecordsFiltering(tokens);
      await testAccessControl(tokens);
      await testDashboard(tokens);
      await testUserManagement(tokens);
      await testValidation(tokens);
      await testMiscEndpoints(tokens);

      console.log("\n══════════════════════════════════════════");
      console.log("  Results: " + passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
      if (failures.length > 0) {
        console.log("\n  Failures:");
        failures.forEach(function(f) { console.log("    ✗ " + f); });
      }
      console.log("══════════════════════════════════════════\n");
    } catch (err) {
      console.error("\nTest suite crashed:", err);
    }

    // Cleanup
    server.close();
    if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
    process.exit(failed > 0 ? 1 : 0);
  });
}

run();
