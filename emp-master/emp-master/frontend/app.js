// app.js — Employee Master frontend logic
// ─────────────────────────────────────────────────────────────────────────────
// Responsibilities:
//   1. Submit the Add-Employee form → POST /employees
//   2. Load and render the employee table → GET /employees
//   3. Client-side search/filter
//   4. Client-side column sorting
//   5. Print button
// ─────────────────────────────────────────────────────────────────────────────

const API_BASE = "http://localhost:3001";

// ── DOM References ────────────────────────────────────────────────────────────

const form          = document.getElementById("employee-form");
const submitBtn     = document.getElementById("submit-btn");
const formError     = document.getElementById("form-error");
const searchInput   = document.getElementById("search-input");
const printBtn      = document.getElementById("print-btn");
const tableWrapper  = document.getElementById("table-wrapper");
const tableStatus   = document.getElementById("table-status");
const tbody         = document.getElementById("employee-tbody");
const tableHeaders  = document.querySelectorAll("th[data-col]");

// ── State ─────────────────────────────────────────────────────────────────────

let allEmployees = [];          // Full list from the server
let sortState = { col: null, asc: true };  // Current sort column & direction

// ── Utility Helpers ───────────────────────────────────────────────────────────

/** Formats a YYYY-MM-DD string to DD/MM/YYYY for display. */
function formatDate(value) {
  if (!value) return "—";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

/** Shows an error message inside the form's alert box. */
function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

/** Clears any existing form error. */
function clearFormError() {
  formError.textContent = "";
  formError.hidden = true;
}

// ── API Functions ─────────────────────────────────────────────────────────────

/**
 * Sends a POST request to save a new employee.
 * @param {Object} employeeData
 * @returns {Promise<Object>} The saved employee record.
 */
async function saveEmployee(employeeData) {
  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(employeeData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Failed to save employee");
  }

  return data;
}

/**
 * Fetches all employees from the server.
 * @returns {Promise<Array>}
 */
async function fetchEmployees() {
  const res = await fetch(`${API_BASE}/employees`);
  if (!res.ok) throw new Error("Failed to fetch employees");
  return res.json();
}

// ── Form Handling ─────────────────────────────────────────────────────────────

/** Collects form field values into a plain object. */
function getFormData() {
  const data = {};
  new FormData(form).forEach((value, key) => {
    data[key] = value.trim();
  });
  return data;
}

/** Validates form inputs on the client side. Returns true if valid. */
function validateForm(data) {
  let valid = true;

  // Remove previous invalid states
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));

  for (const [key, value] of Object.entries(data)) {
    if (!value) {
      const field = form.elements[key];
      if (field) field.classList.add("invalid");
      valid = false;
    }
  }

  if (!valid) {
    showFormError("Please fill in all required fields.");
  }

  return valid;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearFormError();

  const data = getFormData();
  if (!validateForm(data)) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";

  try {
    await saveEmployee(data);
    form.reset();
    await loadEmployees(); // Refresh the table
  } catch (err) {
    showFormError(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Save Employee";
  }
});

// ── Table Rendering ───────────────────────────────────────────────────────────

/** Creates a single <tr> for one employee record. */
function buildTableRow(emp) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${emp.employee_id}</td>
    <td>${emp.full_name}</td>
    <td>${formatDate(emp.dob)}</td>
    <td>${formatDate(emp.doj)}</td>
    <td>${emp.contact}</td>
    <td>${emp.bank_name}</td>
    <td>${emp.account_no}</td>
    <td>${emp.address}</td>
  `;
  return tr;
}

/** Renders the given employee array into the table body. */
function renderTable(employees) {
  tbody.innerHTML = "";

  if (employees.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="8" style="text-align:center;color:#94a3b8;padding:1.5rem;">
      No employees found.
    </td>`;
    tbody.appendChild(tr);
    return;
  }

  employees.forEach((emp) => tbody.appendChild(buildTableRow(emp)));
}

/** Fetches employees from the API and triggers a render. */
async function loadEmployees() {
  tableStatus.textContent = "Loading…";
  tableStatus.hidden = false;
  tableWrapper.hidden = true;

  try {
    allEmployees = await fetchEmployees();
    tableStatus.hidden = true;
    tableWrapper.hidden = false;
    applySearchAndSort();
  } catch {
    tableStatus.textContent = "Could not load employees. Is the server running?";
  }
}

// ── Search ────────────────────────────────────────────────────────────────────

/** Filters employees by matching the search term against ID and name. */
function filterEmployees(employees, query) {
  if (!query) return employees;
  const q = query.toLowerCase();
  return employees.filter(
    (emp) =>
      emp.full_name.toLowerCase().includes(q) ||
      emp.employee_id.toLowerCase().includes(q)
  );
}

searchInput.addEventListener("input", applySearchAndSort);

// ── Sorting ───────────────────────────────────────────────────────────────────

/** Sorts an employee array by the given column key. */
function sortEmployees(employees, col, asc) {
  return [...employees].sort((a, b) => {
    const valA = String(a[col] ?? "").toLowerCase();
    const valB = String(b[col] ?? "").toLowerCase();
    if (valA < valB) return asc ? -1 : 1;
    if (valA > valB) return asc ? 1 : -1;
    return 0;
  });
}

tableHeaders.forEach((th) => {
  th.addEventListener("click", () => {
    const col = th.dataset.col;

    // Toggle direction if clicking the same column, otherwise reset to asc
    if (sortState.col === col) {
      sortState.asc = !sortState.asc;
    } else {
      sortState.col = col;
      sortState.asc = true;
    }

    // Update header arrow indicators
    tableHeaders.forEach((h) => h.classList.remove("sort-asc", "sort-desc"));
    th.classList.add(sortState.asc ? "sort-asc" : "sort-desc");

    applySearchAndSort();
  });
});

/** Applies the current search term and sort state, then re-renders. */
function applySearchAndSort() {
  let result = filterEmployees(allEmployees, searchInput.value);
  if (sortState.col) {
    result = sortEmployees(result, sortState.col, sortState.asc);
  }
  renderTable(result);
}

// ── Print ─────────────────────────────────────────────────────────────────────

printBtn.addEventListener("click", () => window.print());

// ── Bootstrap ─────────────────────────────────────────────────────────────────

loadEmployees();
