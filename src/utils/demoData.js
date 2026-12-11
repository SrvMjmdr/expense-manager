export const DEFAULT_OPENING_BALANCES = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

export const ZERO_OPENING_BALANCES = {
  PhonePe: 0,
  Wallet: 0,
  Cash: 0,
};

// Seeded PRNG (Mulberry32) so "Reset to Demo" always loads consistent, balanced data
function createSeededRandom(seed = 20261211) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatLocalDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

function randAmount(rand, min, max, step = 5) {
  const raw = min + rand() * (max - min);
  return Math.max(min, Math.round(raw / step) * step);
}

const EXPENSE_TEMPLATES = {
  PhonePe: [
    { category: "Recharge", name: "Mobile Recharge", min: 239, max: 599, step: 10, desc: "Prepaid mobile plan recharge via PhonePe" },
    { category: "Recharge", name: "Fiber Broadband", min: 499, max: 799, step: 50, desc: "Monthly broadband internet bill" },
    { category: "Personal Care", name: "Sensodyne", min: 115, max: 195, step: 5, desc: "Bought Sensodyne toothpaste via PhonePe" },
    { category: "Personal Care", name: "Nivea Face Wash", min: 120, max: 185, step: 5, desc: "Bought Nivea face wash via PhonePe" },
    { category: "Personal Care", name: "Park Avenue Soap", min: 90, max: 160, step: 5, desc: "Bought bath soap pack via PhonePe" },
    { category: "Household", name: "Flushmatic", min: 120, max: 180, step: 5, desc: "Bought bathroom cleaner via PhonePe" },
    { category: "Household", name: "Detergent Pack", min: 110, max: 220, step: 10, desc: "Laundry detergent refill via PhonePe" },
    { category: "Food", name: "Doi", min: 35, max: 65, step: 5, desc: "Bought fresh Doi using PhonePe" },
    { category: "Food", name: "7up", min: 25, max: 50, step: 5, desc: "Bought chilled 7up bottle using PhonePe" },
    { category: "Food", name: "Biryani", min: 140, max: 260, step: 10, desc: "Ordered chicken biryani via PhonePe" },
    { category: "Groceries", name: "Supermarket Run", min: 180, max: 450, step: 10, desc: "Weekly cooking oil, atta, and staples" },
    { category: "Medicine", name: "Pharmacy Meds", min: 60, max: 240, step: 10, desc: "Purchased OTC medicines via PhonePe" },
    { category: "Entertainment", name: "Movie Ticket", min: 180, max: 350, step: 10, desc: "Booked movie ticket online" },
    { category: "Clothing", name: "Casual T-Shirt", min: 299, max: 599, step: 50, desc: "Ordered cotton tee online" },
    { category: "Gift", name: "Birthday Gift", min: 200, max: 500, step: 50, desc: "Purchased gift for a friend" },
  ],
  Wallet: [
    { category: "Travel", name: "Rail", min: 10, max: 45, step: 5, desc: "Local train ticket fare from Wallet" },
    { category: "Travel", name: "Metro Recharge", min: 50, max: 150, step: 10, desc: "Kolkata Metro smart card top-up" },
    { category: "Travel", name: "Auto Fare", min: 15, max: 40, step: 5, desc: "Daily shared auto commute" },
    { category: "Food", name: "Maggie", min: 20, max: 80, step: 5, desc: "Bought Masala Maggie packets using Wallet" },
    { category: "Food", name: "Ching's Noodles", min: 60, max: 135, step: 5, desc: "Bought Ching's Schezwan noodles using Wallet" },
    { category: "Food", name: "Doi", min: 30, max: 55, step: 5, desc: "Bought sweet curd from local shop" },
    { category: "Food", name: "Nimki & Tea", min: 15, max: 45, step: 5, desc: "Evening tea and nimki snacks" },
    { category: "Food", name: "Pepsi", min: 20, max: 45, step: 5, desc: "Bought cold drink from local store" },
    { category: "Groceries", name: "Fresh Vegetables", min: 45, max: 140, step: 5, desc: "Bought daily vegetables from market" },
    { category: "Household", name: "Storage Box", min: 40, max: 120, step: 10, desc: "Bought utility container using Wallet" },
    { category: "Personal Care", name: "Haircut", min: 60, max: 120, step: 10, desc: "Salon grooming expense" },
    { category: "Medicine", name: "Medical Store", min: 35, max: 110, step: 5, desc: "Bought basic pharmacy items" },
  ],
  Cash: [
    { category: "Food", name: "Street Snacks", min: 20, max: 70, step: 5, desc: "Phuchka and evening snacks paid in Cash" },
    { category: "Food", name: "Bakery Bread", min: 25, max: 65, step: 5, desc: "Bought bread and biscuits in Cash" },
    { category: "Groceries", name: "Morning Market", min: 50, max: 160, step: 10, desc: "Bought fruits and veggies in Cash" },
    { category: "Travel", name: "Rickshaw Fare", min: 20, max: 50, step: 5, desc: "Short local rickshaw ride" },
    { category: "Household", name: "Hardware Item", min: 30, max: 120, step: 10, desc: "Small home repair supplies" },
  ],
};

const INCOME_TEMPLATES = {
  PhonePe: [
    { category: "Freelance", name: "Freelance Project", min: 1200, max: 3200, step: 100, desc: "Freelance client milestone payment into PhonePe" },
    { category: "Income", name: "Serpclix", min: 550, max: 1550, step: 25, desc: "Online payout received from Serpclix into PhonePe" },
    { category: "Allowance", name: "Allowance", min: 900, max: 2000, step: 100, desc: "Monthly allowance received in PhonePe" },
    { category: "Bonus", name: "Cashback & Bonus", min: 350, max: 1100, step: 50, desc: "Referral bonus and rewards in PhonePe" },
  ],
  Wallet: [
    { category: "Allowance", name: "Allowance", min: 300, max: 850, step: 50, desc: "Personal allowance received into Wallet" },
    { category: "Bonus", name: "Bonus", min: 200, max: 650, step: 50, desc: "Bonus cash added to Wallet" },
  ],
};

const TRANSFER_TEMPLATES = [
  { from: "PhonePe", to: "Wallet", name: "Wallet Top-up", min: 250, max: 650, step: 50, desc: "Transfer from PhonePe to Wallet for daily expenses" },
  { from: "PhonePe", to: "Wallet", name: "Coin Conversion", min: 150, max: 400, step: 50, desc: "Transfer from PhonePe to Wallet for small change" },
  { from: "Wallet", to: "Cash", name: "Cash Withdrawal", min: 150, max: 400, step: 50, desc: "Moved cash from Wallet for local market shopping" },
  { from: "PhonePe", to: "Cash", name: "ATM Cash", min: 200, max: 500, step: 50, desc: "Transfer from PhonePe to Cash for travel & errands" },
];

export function generateDemoTransactions() {
  const rand = createSeededRandom(20261211);
  const rows = [];

  // Helper to spread entries evenly across 90 days (3 months) with slight jitter
  function spreadDay(index, total) {
    const base = Math.floor((index / total) * 89);
    const jitter = Math.floor(rand() * 3) - 1;
    return Math.min(89, Math.max(0, base + jitter));
  }

  // 1. 30 Income entries (18 PhonePe, 12 Wallet)
  for (let i = 0; i < 30; i++) {
    const account = i < 18 ? "PhonePe" : "Wallet";
    const tpl = pick(rand, INCOME_TEMPLATES[account]);
    rows.push({
      date: formatLocalDate(spreadDay(i, 30)),
      transaction_type: "income",
      amount: randAmount(rand, tpl.min, tpl.max, tpl.step),
      category: tpl.category,
      transaction_name: tpl.name,
      from_account: "",
      to_account: account,
      transaction_description: tpl.desc,
    });
  }

  // 2. 30 Transfer entries (15 PhonePe->Wallet, 10 Wallet->Cash, 5 PhonePe->Cash)
  for (let i = 0; i < 30; i++) {
    let tpl;
    if (i < 15) {
      tpl = i % 2 === 0 ? TRANSFER_TEMPLATES[0] : TRANSFER_TEMPLATES[1];
    } else if (i < 25) {
      tpl = TRANSFER_TEMPLATES[2];
    } else {
      tpl = TRANSFER_TEMPLATES[3];
    }

    rows.push({
      date: formatLocalDate(spreadDay(i, 30)),
      transaction_type: "transfer",
      amount: randAmount(rand, tpl.min, tpl.max, tpl.step),
      category: "Transfer",
      transaction_name: tpl.name,
      from_account: tpl.from,
      to_account: tpl.to,
      transaction_description: tpl.desc,
    });
  }

  // 3. 240 Expense entries (100 PhonePe, 110 Wallet, 30 Cash)
  for (let i = 0; i < 240; i++) {
    let account = "Wallet";
    if (i < 100) account = "PhonePe";
    else if (i >= 210) account = "Cash";

    const tpl = pick(rand, EXPENSE_TEMPLATES[account]);
    rows.push({
      date: formatLocalDate(spreadDay(i, 240)),
      transaction_type: "expense",
      amount: randAmount(rand, tpl.min, tpl.max, tpl.step),
      category: tpl.category,
      transaction_name: tpl.name,
      from_account: account,
      to_account: "",
      transaction_description: tpl.desc,
    });
  }

  // Sort oldest -> newest so newer dates get higher auto-increment IDs in Supabase
  rows.sort((a, b) => a.date.localeCompare(b.date));
  return rows;
}

async function deleteAllTransactions(db) {
  const { error: deleteError } = await db
    .from("transactions")
    .delete()
    .gt("id", 0);

  if (deleteError) {
    throw new Error(`Failed to clear history: ${deleteError.message}`);
  }
}

export async function resetToDemoData(db) {
  // 1. Clear all existing rows from Supabase
  await deleteAllTransactions(db);

  // 2. Generate 300 rows covering 3 months & insert in batches of 100
  const demoRows = generateDemoTransactions();
  const BATCH_SIZE = 100;

  for (let i = 0; i < demoRows.length; i += BATCH_SIZE) {
    const batch = demoRows.slice(i, i + BATCH_SIZE);
    const { error: insertError } = await db.from("transactions").insert(batch);
    if (insertError) {
      throw new Error(`Failed to insert demo batch: ${insertError.message}`);
    }
  }

  // 3. Reset opening balances back to defaults
  localStorage.setItem(
    "opening_balances",
    JSON.stringify(DEFAULT_OPENING_BALANCES)
  );

  return demoRows.length;
}

export async function clearAllData(db) {
  await deleteAllTransactions(db);

  localStorage.setItem(
    "opening_balances",
    JSON.stringify(ZERO_OPENING_BALANCES)
  );
}