// routes/employees.js — Employee CRUD route handlers

const express = require("express");
const router = express.Router();

// ─── Validation ──────────────────────────────────────────────────────────────

const REQUIRED_FIELDS = [
  "employee_id",
  "full_name",
  "dob",
  "address",
  "contact",
  "doj",
  "bank_name",
  "account_no",
];

/**
 * Returns an array of missing field names, or an empty array if all present.
 */
function getMissingFields(body) {
  return REQUIRED_FIELDS.filter(
    (field) => body[field] === undefined || String(body[field]).trim() === ""
  );
}

// ─── Route Factory ───────────────────────────────────────────────────────────

/**
 * Attaches employee routes to the given Express router.
 * @param {import('better-sqlite3').Database} db
 */
function createEmployeeRoutes(db) {
  // Prepared statements (compiled once, reused for every request)
  const stmtInsert = db.prepare(`
    INSERT INTO employees
      (employee_id, full_name, dob, address, contact, doj, bank_name, account_no)
    VALUES
      (@employee_id, @full_name, @dob, @address, @contact, @doj, @bank_name, @account_no)
  `);

  const stmtSelectAll = db.prepare(`
    SELECT * FROM employees ORDER BY created_at DESC
  `);

  // ── POST /employees — Save a new employee ──────────────────────────────────
  router.post("/", (req, res) => {
    const missing = getMissingFields(req.body);
    if (missing.length > 0) {
      return res.status(400).json({
        error: "Missing required fields",
        fields: missing,
      });
    }

    try {
      const result = stmtInsert.run(req.body);
      const newEmployee = db
        .prepare("SELECT * FROM employees WHERE id = ?")
        .get(result.lastInsertRowid);

      return res.status(201).json(newEmployee);
    } catch (err) {
      // SQLite UNIQUE constraint on employee_id
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return res.status(409).json({
          error: `Employee ID "${req.body.employee_id}" already exists`,
        });
      }
      throw err; // Let the global error handler deal with the rest
    }
  });

  // ── GET /employees — Retrieve all employees ────────────────────────────────
  router.get("/", (req, res) => {
    const employees = stmtSelectAll.all();
    return res.json(employees);
  });

  return router;
}

module.exports = createEmployeeRoutes;
