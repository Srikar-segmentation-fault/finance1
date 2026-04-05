const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { run, getOne } = require("../models/database");
const { generateToken } = require("../middleware/auth");
const { validate, userCreateSchema } = require("../middleware/validate");

const router = express.Router();

// POST /api/auth/register
router.post("/register", validate(userCreateSchema), async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    const existing = getOne("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role || "viewer";

    run(
      "INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)",
      [id, email, hashedPassword, name, userRole]
    );

    const token = generateToken(id);
    res.status(201).json({
      message: "User registered successfully",
      user: { id, email, name, role: userRole, status: "active" },
      token,
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = getOne("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.status === "inactive") {
      return res.status(403).json({ error: "Account is inactive" });
    }

    const token = generateToken(user.id);
    res.json({
      message: "Login successful",
      user: { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/auth/me
const { authenticate } = require("../middleware/auth");
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
