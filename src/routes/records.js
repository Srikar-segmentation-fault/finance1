const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { query, run, getOne } = require("../models/database");
const { authenticate, authorize } = require("../middleware/auth");
const { validate, recordCreateSchema, recordUpdateSchema } = require("../middleware/validate");

const router = express.Router();

router.use(authenticate);

// GET /api/records - List records with filtering & pagination
router.get("/", authorize("admin", "analyst", "viewer"), (req, res) => {
  try {
    const { type, category, date_from, date_to, search, page = 1, limit = 20, sort_by = "date", sort_order = "desc" } = req.query;

    let whereClauses = ["is_deleted = 0"];
    const params = [];

    if (type) { whereClauses.push("type = ?"); params.push(type); }
    if (category) { whereClauses.push("category = ?"); params.push(category); }
    if (date_from) { whereClauses.push("date >= ?"); params.push(date_from); }
    if (date_to) { whereClauses.push("date <= ?"); params.push(date_to); }
    if (search) {
      whereClauses.push("(description LIKE ? OR category LIKE ?)");
      params.push("%" + search + "%", "%" + search + "%");
    }

    const whereStr = whereClauses.join(" AND ");

    const countResult = getOne(
      "SELECT COUNT(*) as total FROM financial_records WHERE " + whereStr,
      params
    );

    const allowedSorts = ["date", "amount", "category", "created_at"];
    const sortField = allowedSorts.includes(sort_by) ? sort_by : "date";
    const order = sort_order === "asc" ? "ASC" : "DESC";

    const lim = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
    const pg = Math.max(parseInt(page) || 1, 1);
    const offset = (pg - 1) * lim;

    const allParams = params.concat([lim, offset]);
    const records = query(
      "SELECT * FROM financial_records WHERE " + whereStr + " ORDER BY " + sortField + " " + order + " LIMIT ? OFFSET ?",
      allParams
    );

    const categories = query("SELECT DISTINCT category FROM financial_records WHERE is_deleted = 0 ORDER BY category", []);

    res.json({
      records: records,
      categories: categories.map(function(c) { return c.category; }),
      pagination: {
        page: pg,
        limit: lim,
        total: countResult.total,
        pages: Math.ceil(countResult.total / lim),
      },
    });
  } catch (err) {
    console.error("List records error:", err);
    res.status(500).json({ error: "Internal server error", debug: err.message });
  }
});

// GET /api/records/:id - Get single record
router.get("/:id", authorize("admin", "analyst", "viewer"), (req, res) => {
  try {
    const record = getOne("SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0", [req.params.id]);
    if (!record) return res.status(404).json({ error: "Record not found" });
    res.json({ record: record });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/records - Create record (admin only)
router.post("/", authorize("admin"), validate(recordCreateSchema), (req, res) => {
  try {
    const id = uuidv4();
    var amount = req.body.amount;
    var type = req.body.type;
    var category = req.body.category;
    var date = req.body.date;
    var description = req.body.description;

    run(
      "INSERT INTO financial_records (id, user_id, amount, type, category, date, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [id, req.user.id, amount, type, category, date, description || null]
    );

    const record = getOne("SELECT * FROM financial_records WHERE id = ?", [id]);
    res.status(201).json({ message: "Record created", record: record });
  } catch (err) {
    console.error("Create record error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/records/:id - Update record (admin only)
router.put("/:id", authorize("admin"), validate(recordUpdateSchema), (req, res) => {
  try {
    const record = getOne("SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0", [req.params.id]);
    if (!record) return res.status(404).json({ error: "Record not found" });

    var amount = req.body.amount;
    var type = req.body.type;
    var category = req.body.category;
    var date = req.body.date;
    var description = req.body.description;
    
    const updates = [];
    const params = [];

    if (amount !== undefined) { updates.push("amount = ?"); params.push(amount); }
    if (type) { updates.push("type = ?"); params.push(type); }
    if (category) { updates.push("category = ?"); params.push(category); }
    if (date) { updates.push("date = ?"); params.push(date); }
    if (description !== undefined) { updates.push("description = ?"); params.push(description); }

    if (updates.length === 0) return res.status(400).json({ error: "No fields to update" });

    updates.push("updated_at = datetime('now')");
    params.push(req.params.id);

    run("UPDATE financial_records SET " + updates.join(", ") + " WHERE id = ?", params);

    const updated = getOne("SELECT * FROM financial_records WHERE id = ?", [req.params.id]);
    res.json({ message: "Record updated", record: updated });
  } catch (err) {
    console.error("Update record error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/records/:id - Soft delete record (admin only)
router.delete("/:id", authorize("admin"), (req, res) => {
  try {
    const record = getOne("SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0", [req.params.id]);
    if (!record) return res.status(404).json({ error: "Record not found" });

    run("UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?", [req.params.id]);
    res.json({ message: "Record deleted" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
