const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { query, run, getOne } = require("../models/database");
const { authenticate, authorize } = require("../middleware/auth");
const { validate, userCreateSchema, userUpdateSchema } = require("../middleware/validate");

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

// GET /api/users - List all users (admin only)
router.get("/", authorize("admin"), (req, res) => {
  try {
    const { status, role, page = 1, limit = 20 } = req.query;
    let sql = "SELECT id, email, name, role, status, created_at, updated_at FROM users WHERE 1=1";
    const params = [];

    if (status) { sql += " AND status = ?"; params.push(status); }
    if (role) { sql += " AND role = ?"; params.push(role); }

    sql += " ORDER BY created_at DESC";

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const countResult = getOne(`SELECT COUNT(*) as total FROM users WHERE 1=1${status ? " AND status = ?" : ""}${role ? " AND role = ?" : ""}`,
      [...(status ? [status] : []), ...(role ? [role] : [])]);

    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const users = query(sql, params);
    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        pages: Math.ceil(countResult.total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error("List users error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/users/:id - Get user by ID (admin only)
router.get("/:id", authorize("admin"), (req, res) => {
  try {
    const user = getOne("SELECT id, email, name, role, status, created_at, updated_at FROM users WHERE id = ?", [req.params.id]);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/users - Create user (admin only)
router.post("/", authorize("admin"), validate(userCreateSchema), async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    const existing = getOne("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);
    run(
      "INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)",
      [id, email, hashedPassword, name, role || "viewer"]
    );

    const user = getOne("SELECT id, email, name, role, status, created_at FROM users WHERE id = ?", [id]);
    res.status(201).json({ message: "User created", user });
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/users/:id - Update user (admin only)
router.patch("/:id", authorize("admin"), validate(userUpdateSchema), (req, res) => {
  try {
    const user = getOne("SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { name, role, status } = req.body;
    const updates = [];
    const params = [];

    if (name) { updates.push("name = ?"); params.push(name); }
    if (role) { updates.push("role = ?"); params.push(role); }
    if (status) { updates.push("status = ?"); params.push(status); }

    if (updates.length === 0) return res.status(400).json({ error: "No fields to update" });

    updates.push("updated_at = datetime('now')");
    params.push(req.params.id);

    run(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, params);

    const updated = getOne("SELECT id, email, name, role, status, created_at, updated_at FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "User updated", user: updated });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/users/:id - Delete user (admin only)
router.delete("/:id", authorize("admin"), (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }
    const user = getOne("SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Soft delete - set to inactive
    run("UPDATE users SET status = 'inactive', updated_at = datetime('now') WHERE id = ?", [req.params.id]);
    res.json({ message: "User deactivated" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
