const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");
const { initDatabase } = require("./models/database");
const { seedDatabase } = require("./utils/seed");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: "Too many requests, please try again later" },
});
app.use("/api/", limiter);

// Serve static frontend
app.use(express.static(path.join(__dirname, "../public")));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/records", require("./routes/records"));
app.use("/api/dashboard", require("./routes/dashboard"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API documentation endpoint
app.get("/api/docs", (req, res) => {
  res.json({
    name: "Finance Dashboard API",
    version: "1.0.0",
    endpoints: {
      auth: {
        "POST /api/auth/register": { body: { email: "string", password: "string", name: "string", role: "admin|analyst|viewer" }, desc: "Register new user" },
        "POST /api/auth/login": { body: { email: "string", password: "string" }, desc: "Login and get JWT token" },
        "GET /api/auth/me": { auth: "Bearer token", desc: "Get current user info" },
      },
      users: {
        "GET /api/users": { auth: "admin", desc: "List users with pagination" },
        "GET /api/users/:id": { auth: "admin", desc: "Get user by ID" },
        "POST /api/users": { auth: "admin", desc: "Create new user" },
        "PATCH /api/users/:id": { auth: "admin", desc: "Update user" },
        "DELETE /api/users/:id": { auth: "admin", desc: "Deactivate user" },
      },
      records: {
        "GET /api/records": { auth: "all roles", query: "type, category, date_from, date_to, search, page, limit, sort_by, sort_order", desc: "List records with filtering" },
        "GET /api/records/:id": { auth: "all roles", desc: "Get single record" },
        "POST /api/records": { auth: "admin", desc: "Create record" },
        "PUT /api/records/:id": { auth: "admin", desc: "Update record" },
        "DELETE /api/records/:id": { auth: "admin", desc: "Soft delete record" },
      },
      dashboard: {
        "GET /api/dashboard/summary": { auth: "all roles", desc: "Total income, expenses, net balance" },
        "GET /api/dashboard/category-breakdown": { auth: "admin, analyst", desc: "Totals grouped by category" },
        "GET /api/dashboard/monthly-trends": { auth: "admin, analyst", query: "year", desc: "Monthly income/expense trends" },
        "GET /api/dashboard/weekly-trends": { auth: "admin, analyst", desc: "Weekly breakdown" },
        "GET /api/dashboard/recent-activity": { auth: "all roles", query: "limit", desc: "Recent records" },
      },
    },
    demo_credentials: {
      admin: { email: "admin@finance.com", password: "password123" },
      analyst: { email: "analyst@finance.com", password: "password123" },
      viewer: { email: "viewer@finance.com", password: "password123" },
    },
  });
});

// 404 handler
app.use("/api/*path", (req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
async function start() {
  try {
    await initDatabase();
    console.log("Database initialized");
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Finance API running at http://localhost:${PORT}`);
      console.log(`API Docs: http://localhost:${PORT}/api/docs`);
      console.log(`Dashboard UI: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start:", err);
    process.exit(1);
  }
}

start();
