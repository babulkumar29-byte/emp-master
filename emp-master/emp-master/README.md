# Employee Master

A lightweight full-stack web app to manage employee records.

---

## Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | Plain HTML + CSS + Vanilla JS      |
| Backend  | Node.js + Express                  |
| Database | SQLite (via `better-sqlite3`)       |

---

## Project Structure

```
emp-master/
├── backend/
│   ├── routes/
│   │   └── employees.js   # POST /employees, GET /employees
│   ├── db.js              # SQLite init & schema
│   ├── server.js          # Express entry point
│   └── package.json
├── frontend/
│   ├── index.html         # UI markup
│   ├── style.css          # Styles + print styles
│   └── app.js             # Form handling, table, search, sort
└── README.md
```

---

## Getting Started

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Start the server

```bash
node server.js
# ✅  Employee Master API running at http://localhost:3001
```

### 3. Open the app

Navigate to **http://localhost:3001** in your browser.

---

## API Endpoints

| Method | Endpoint      | Description              |
|--------|---------------|--------------------------|
| GET    | /employees    | Retrieve all employees   |
| POST   | /employees    | Save a new employee      |

### POST /employees — Request Body

```json
{
  "employee_id": "EMP001",
  "full_name":   "Rahul Sharma",
  "dob":         "1990-05-15",
  "address":     "12, MG Road, Raipur, CG 492001",
  "contact":     "9876543210",
  "doj":         "2022-01-03",
  "bank_name":   "State Bank of India",
  "account_no":  "12345678901"
}
```

---

## Features

- **Add employee** via form with client-side validation
- **View all employees** in a sortable table
- **Search** by name or employee ID
- **Sort** by any column (click the column header)
- **Print** the employee list (form and controls are hidden in print view)
- Duplicate Employee ID is rejected with a clear error

---

## Bonus Features Implemented

- Form validation (empty-field highlighting + error message)
- Responsive layout (mobile-friendly grid)
- Column sort with direction indicator
- Live search filter
- Print-friendly CSS (`@media print`)
