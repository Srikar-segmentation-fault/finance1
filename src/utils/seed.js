const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { run, getOne } = require("../models/database");

const CATEGORIES = ["Salary", "Freelance", "Investments", "Rent", "Utilities", "Food", "Transport", "Healthcare", "Education", "Entertainment", "Shopping", "Travel"];

async function seedDatabase() {
  // Check if already seeded
  const existing = getOne("SELECT COUNT(*) as count FROM users");
  if (existing.count > 0) {
    console.log("Database already has data, skipping seed.");
    return;
  }

  console.log("Seeding database...");

  // Create demo users
  const adminId = uuidv4();
  const analystId = uuidv4();
  const viewerId = uuidv4();
  const password = await bcrypt.hash("password123", 10);

  run("INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)",
    [adminId, "admin@finance.com", password, "Admin User", "admin"]);
  run("INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)",
    [analystId, "analyst@finance.com", password, "Analyst User", "analyst"]);
  run("INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)",
    [viewerId, "viewer@finance.com", password, "Viewer User", "viewer"]);

  // Generate sample records across 6 months
  const records = [];
  for (let m = 0; m < 6; m++) {
    const month = String(m + 1).padStart(2, "0");
    const year = "2026";

    // Income entries
    records.push({ amount: 5000, type: "income", category: "Salary", date: `${year}-${month}-01`, desc: "Monthly salary" });
    if (Math.random() > 0.5) {
      records.push({ amount: 500 + Math.floor(Math.random() * 2000), type: "income", category: "Freelance", date: `${year}-${month}-15`, desc: "Freelance project" });
    }
    if (Math.random() > 0.7) {
      records.push({ amount: 100 + Math.floor(Math.random() * 500), type: "income", category: "Investments", date: `${year}-${month}-20`, desc: "Investment returns" });
    }

    // Expense entries
    records.push({ amount: 1200, type: "expense", category: "Rent", date: `${year}-${month}-01`, desc: "Monthly rent" });
    records.push({ amount: 150 + Math.floor(Math.random() * 100), type: "expense", category: "Utilities", date: `${year}-${month}-05`, desc: "Electricity & water" });
    records.push({ amount: 200 + Math.floor(Math.random() * 300), type: "expense", category: "Food", date: `${year}-${month}-10`, desc: "Groceries" });
    records.push({ amount: 50 + Math.floor(Math.random() * 150), type: "expense", category: "Transport", date: `${year}-${month}-12`, desc: "Commute expenses" });
    if (Math.random() > 0.4) {
      records.push({ amount: 100 + Math.floor(Math.random() * 400), type: "expense", category: "Shopping", date: `${year}-${month}-18`, desc: "Online shopping" });
    }
    if (Math.random() > 0.6) {
      records.push({ amount: 50 + Math.floor(Math.random() * 200), type: "expense", category: "Entertainment", date: `${year}-${month}-22`, desc: "Movies and dining out" });
    }
  }

  for (const r of records) {
    run(
      "INSERT INTO financial_records (id, user_id, amount, type, category, date, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [uuidv4(), adminId, r.amount, r.type, r.category, r.date, r.desc]
    );
  }

  console.log(`Seeded: 3 users, ${records.length} financial records`);
}

module.exports = { seedDatabase };
