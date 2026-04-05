// Generic validation middleware factory
function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === "")) {
        errors.push(`${field} is required`);
        continue;
      }

      if (value === undefined || value === null) continue;

      if (rules.type === "number" && (typeof value !== "number" || isNaN(value))) {
        errors.push(`${field} must be a valid number`);
      }
      if (rules.type === "string" && typeof value !== "string") {
        errors.push(`${field} must be a string`);
      }
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(", ")}`);
      }
      if (rules.minLength && typeof value === "string" && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters`);
      }
      if (rules.maxLength && typeof value === "string" && value.length > rules.maxLength) {
        errors.push(`${field} must be at most ${rules.maxLength} characters`);
      }
      if (rules.min !== undefined && typeof value === "number" && value < rules.min) {
        errors.push(`${field} must be at least ${rules.min}`);
      }
      if (rules.pattern && typeof value === "string" && !rules.pattern.test(value)) {
        errors.push(`${field} has invalid format`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }
    next();
  };
}

// Predefined validation schemas
const userCreateSchema = {
  email: { required: true, type: "string", pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { required: true, type: "string", minLength: 6 },
  name: { required: true, type: "string", minLength: 1, maxLength: 100 },
  role: { type: "string", enum: ["admin", "analyst", "viewer"] },
};

const userUpdateSchema = {
  name: { type: "string", minLength: 1, maxLength: 100 },
  role: { type: "string", enum: ["admin", "analyst", "viewer"] },
  status: { type: "string", enum: ["active", "inactive"] },
};

const recordCreateSchema = {
  amount: { required: true, type: "number", min: 0.01 },
  type: { required: true, type: "string", enum: ["income", "expense"] },
  category: { required: true, type: "string", minLength: 1, maxLength: 50 },
  date: { required: true, type: "string", pattern: /^\d{4}-\d{2}-\d{2}$/ },
  description: { type: "string", maxLength: 500 },
};

const recordUpdateSchema = {
  amount: { type: "number", min: 0.01 },
  type: { type: "string", enum: ["income", "expense"] },
  category: { type: "string", minLength: 1, maxLength: 50 },
  date: { type: "string", pattern: /^\d{4}-\d{2}-\d{2}$/ },
  description: { type: "string", maxLength: 500 },
};

module.exports = {
  validate,
  userCreateSchema,
  userUpdateSchema,
  recordCreateSchema,
  recordUpdateSchema,
};
