const jwt = require("jsonwebtoken");
const { getOne } = require("../models/database");

const JWT_SECRET = process.env.JWT_SECRET || "finance-dashboard-secret-key-2026";

// Verify JWT token
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required", message: "Missing or invalid Authorization header" });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = getOne("SELECT id, email, name, role, status FROM users WHERE id = ?", [decoded.userId]);
    if (!user) return res.status(401).json({ error: "User not found" });
    if (user.status === "inactive") return res.status(403).json({ error: "Account is inactive" });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Role-based access control factory
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Authentication required" });
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Forbidden",
        message: `Role '${req.user.role}' is not authorized for this action. Required: ${allowedRoles.join(", ")}`
      });
    }
    next();
  };
}

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "24h" });
}

module.exports = { authenticate, authorize, generateToken, JWT_SECRET };
