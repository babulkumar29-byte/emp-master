// server.js — Application entry point

const express = require("express");
const cors = require("cors");
const path = require("path");

const initDatabase = require("./db");
const createEmployeeRoutes = require("./routes/employees");

// ─── Configuration ────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;

// ─── App Setup ────────────────────────────────────────────────────────────────

const app = express();
const db = initDatabase();

app.use(cors());
app.use(express.json());

// Serve the frontend's static files in production
app.use(express.static(path.join(__dirname, "../frontend")));

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use("/employees", createEmployeeRoutes(db));

// Catch-all: serve the SPA for any non-API route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`✅  Employee Master API running at http://localhost:${PORT}`);
});
