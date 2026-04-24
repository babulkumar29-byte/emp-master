// db.js — Database setup and initialization

const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "employees.db");

/**
 * Opens (or creates) the SQLite database and ensures the
 * employees table exists with the correct schema.
 */
function initDatabase() {
  const db = new Database(DB_PATH);

  // Enable WAL mode for better concurrent read performance
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id TEXT    NOT NULL UNIQUE,
      full_name   TEXT    NOT NULL,
      dob         TEXT    NOT NULL,
      address     TEXT    NOT NULL,
      contact     TEXT    NOT NULL,
      doj         TEXT    NOT NULL,
      bank_name   TEXT    NOT NULL,
      account_no  TEXT    NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  return db;
}

module.exports = initDatabase;
