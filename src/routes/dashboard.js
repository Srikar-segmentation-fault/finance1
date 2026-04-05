const express = require("express");
const { query, getOne } = require("../models/database");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

// GET /api/dashboard/summary - Overall financial summary
// Analysts and Admins can access
router.get("/summary", authorize("admin", "analyst", "viewer"), (req, res) => {
  try {
    const totalIncome = getOne(
      "SELECT COALESCE(SUM(amount), 0) as total FROM financial_records WHERE type = 'income' AND is_deleted = 0"
    );
    const totalExpense = getOne(
      "SELECT COALESCE(SUM(amount), 0) as total FROM financial_records WHERE type = 'expense' AND is_deleted = 0"
    );
    const recordCount = getOne(
      "SELECT COUNT(*) as count FROM financial_records WHERE is_deleted = 0"
    );

    res.json({
      summary: {
        total_income: totalIncome.total,
        total_expenses: totalExpense.total,
        net_balance: totalIncome.total - totalExpense.total,
        total_records: recordCount.count,
      },
    });
  } catch (err) {
    console.error("Summary error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/category-breakdown - Totals by category
router.get("/category-breakdown", authorize("admin", "analyst"), (req, res) => {
  try {
    const { type } = req.query; // optional filter by income/expense
    let sql = `
      SELECT category, type, 
        SUM(amount) as total, 
        COUNT(*) as count
      FROM financial_records 
      WHERE is_deleted = 0
    `;
    const params = [];
    if (type) { sql += " AND type = ?"; params.push(type); }
    sql += " GROUP BY category, type ORDER BY total DESC";

    const breakdown = query(sql, params);
    res.json({ breakdown });
  } catch (err) {
    console.error("Category breakdown error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/monthly-trends - Monthly income/expense trends
router.get("/monthly-trends", authorize("admin", "analyst"), (req, res) => {
  try {
    const { year } = req.query;
    let sql = `
      SELECT 
        strftime('%Y-%m', date) as month,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records 
      WHERE is_deleted = 0
    `;
    const params = [];
    if (year) { sql += " AND strftime('%Y', date) = ?"; params.push(year); }
    sql += " GROUP BY month, type ORDER BY month ASC";

    const trends = query(sql, params);

    // Reshape into monthly objects
    const monthMap = {};
    trends.forEach((row) => {
      if (!monthMap[row.month]) {
        monthMap[row.month] = { month: row.month, income: 0, expense: 0, net: 0 };
      }
      if (row.type === "income") monthMap[row.month].income = row.total;
      if (row.type === "expense") monthMap[row.month].expense = row.total;
      monthMap[row.month].net = monthMap[row.month].income - monthMap[row.month].expense;
    });

    res.json({ trends: Object.values(monthMap) });
  } catch (err) {
    console.error("Monthly trends error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/recent-activity - Last N records
router.get("/recent-activity", authorize("admin", "analyst", "viewer"), (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const records = query(
      "SELECT * FROM financial_records WHERE is_deleted = 0 ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    res.json({ records });
  } catch (err) {
    console.error("Recent activity error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/weekly-trends - Weekly breakdown for current month
router.get("/weekly-trends", authorize("admin", "analyst"), (req, res) => {
  try {
    const sql = `
      SELECT 
        strftime('%W', date) as week_number,
        MIN(date) as week_start,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records 
      WHERE is_deleted = 0
      GROUP BY week_number, type
      ORDER BY week_number DESC
      LIMIT 20
    `;
    const trends = query(sql);
    res.json({ trends });
  } catch (err) {
    console.error("Weekly trends error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
