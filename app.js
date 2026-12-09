// 1. Initialize Supabase Client
const SUPABASE_URL = "https://obcfcconvcvawharerqo.supabase.co";
const SUPABASE_KEY = "sb_publishable_tWudSuDvyRQW9I5Y3UMv5Q_1gfLb0gm";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 2. DOM Elements
const txForm = document.getElementById("txForm");
const submitBtn = document.getElementById("submitBtn");
const statusMsg = document.getElementById("statusMsg");
const txTableBody = document.getElementById("txTableBody");
const filterType = document.getElementById("filterType");
const searchInput = document.getElementById("searchInput");

const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const netBalanceEl = document.getElementById("netBalance");

const themeToggle = document.getElementById("themeToggle");
const installBtn = document.getElementById("installBtn");

// Set today's date as default
document.getElementById("date").valueAsDate = new Date();

let allTransactions = [];

// 3. Helper Functions
function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(Number(value) || 0);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// 4. Fetch Transactions from Supabase
async function loadTransactions() {
  const { data, error } = await db
    .from("transactions")
    .select("*")
    .order("date", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    txTableBody.innerHTML = `<tr><td colspan="10" class="empty-state">Error: ${escapeHtml(error.message)}</td></tr>`;
    return;
  }

  allTransactions = data || [];
  updateSummary(allTransactions);
  renderTable();
}

// 5. Update Summary Cards (Transfers do not change Net Balance)
function updateSummary(rows) {
  let income = 0;
  let expense = 0;

  for (const row of rows) {
    const amt = Number(row.amount) || 0;
    if (row.transaction_type === "income") income += amt;
    if (row.transaction_type === "expense") expense += amt;
  }

  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
  netBalanceEl.textContent = formatCurrency(income - expense);
}

// 6. Render Filtered Table
function renderTable() {
  const selectedType = filterType.value;
  const query = searchInput.value.trim().toLowerCase();

  const filtered = allTransactions.filter((tx) => {
    const matchesType = selectedType === "all" || tx.transaction_type === selectedType;
    const searchable = [
      tx.category,
      tx.transaction_name,
      tx.from_account,
      tx.to_account,
      tx.transaction_description
    ]
      .join(" ")
      .toLowerCase();

    return matchesType && searchable.includes(query);
  });

  if (filtered.length === 0) {
    txTableBody.innerHTML = `<tr><td colspan="10" class="empty-state">No transactions found.</td></tr>`;
    return;
  }

  txTableBody.innerHTML = filtered
    .map(
      (tx, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHtml(tx.date)}</td>
        <td><span class="badge badge-${tx.transaction_type}">${escapeHtml(tx.transaction_type)}</span></td>
        <td class="amount-${tx.transaction_type}">${formatCurrency(tx.amount)}</td>
        <td>${escapeHtml(tx.category)}</td>
        <td><strong>${escapeHtml(tx.transaction_name)}</strong></td>
        <td>${escapeHtml(tx.from_account) || "-"}</td>
        <td>${escapeHtml(tx.to_account) || "-"}</td>
        <td class="desc-cell">${escapeHtml(tx.transaction_description) || "-"}</td>
        <td>
          <button class="btn-delete" onclick="deleteTransaction(${tx.id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

// 7. Add New Transaction
txForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  statusMsg.textContent = "Saving...";

  const payload = {
    date: document.getElementById("date").value,
    transaction_type: document.getElementById("transactionType").value,
    amount: parseFloat(document.getElementById("amount").value),
    category: document.getElementById("category").value.trim(),
    transaction_name: document.getElementById("transactionName").value.trim(),
    from_account: document.getElementById("fromAccount").value.trim(),
    to_account: document.getElementById("toAccount").value.trim(),
    transaction_description: document.getElementById("transactionDescription").value.trim()
  };

  const { error } = await db.from("transactions").insert([payload]);

  if (error) {
    statusMsg.textContent = `Error: ${error.message}`;
  } else {
    statusMsg.textContent = "Saved!";
    txForm.reset();
    document.getElementById("date").valueAsDate = new Date();
    await loadTransactions();
    setTimeout(() => (statusMsg.textContent = ""), 2500);
  }

  submitBtn.disabled = false;
});

// 8. Delete Transaction
window.deleteTransaction = async function (id) {
  if (!confirm("Delete this transaction?")) return;

  const { error } = await db.from("transactions").delete().eq("id", id);
  if (error) {
    alert(`Failed to delete: ${error.message}`);
    return;
  }
  await loadTransactions();
};

// 9. Filter & Search Listeners
filterType.addEventListener("change", renderTable);
searchInput.addEventListener("input", renderTable);

// 10. Dark Theme Toggle
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  localStorage.setItem("theme", theme);
}

const savedTheme =
  localStorage.getItem("theme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// 11. PWA Service Worker & Install Prompt
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

let deferredPrompt;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

// Initial Load
loadTransactions();