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
function createSeededRandom(seed = 20261212) {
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
    { category: "Recharge", name: "Jio Prepaid Plan", min: 239, max: 399, step: 10, desc: "Monthly mobile recharge via PhonePe" },
    { category: "Recharge", name: "Airtel Fiber Bill", min: 499, max: 799, step: 50, desc: "Monthly home Wi-Fi broadband payment" },
    { category: "Recharge", name: "Electricity Bill", min: 320, max: 680, step: 20, desc: "CESC electricity bill paid via PhonePe" },
    { category: "Personal Care", name: "Cetaphil Cleanser", min: 180, max: 340, step: 10, desc: "Bought skincare cleanser online via PhonePe" },
    { category: "Personal Care", name: "Himalaya Neem Wash", min: 95, max: 165, step: 5, desc: "Bought face wash pack via PhonePe" },
    { category: "Personal Care", name: "Colgate MaxFresh", min: 85, max: 145, step: 5, desc: "Bought toothpaste twin pack via PhonePe" },
    { category: "Personal Care", name: "Dove Bath Bar", min: 110, max: 185, step: 5, desc: "Bought bath soap multipack via PhonePe" },
    { category: "Household", name: "Lizol Disinfectant", min: 110, max: 210, step: 10, desc: "Bought floor cleaner bottle via PhonePe" },
    { category: "Household", name: "Surf Excel Liquid", min: 140, max: 260, step: 10, desc: "Laundry detergent refill via PhonePe" },
    { category: "Household", name: "Vim Dishwash Gel", min: 90, max: 155, step: 5, desc: "Kitchen dishwashing liquid via PhonePe" },
    { category: "Food", name: "Mishti Doi", min: 40, max: 80, step: 5, desc: "Bought fresh sweet curd via PhonePe" },
    { category: "Food", name: "Cold Coffee", min: 45, max: 95, step: 5, desc: "Evening iced coffee at cafe via PhonePe" },
    { category: "Food", name: "Chicken Roll", min: 70, max: 130, step: 10, desc: "Ordered Kolkata egg chicken roll via PhonePe" },
    { category: "Food", name: "Masala Dosa", min: 80, max: 150, step: 10, desc: "South Indian breakfast order via PhonePe" },
    { category: "Food", name: "Mutton Biryani", min: 190, max: 320, step: 10, desc: "Weekend biryani delivery via PhonePe" },
    { category: "Groceries", name: "Blinkit Essentials", min: 160, max: 380, step: 10, desc: "Mustard oil, basmati rice, and pulses" },
    { category: "Groceries", name: "Milk & Paneer", min: 75, max: 145, step: 5, desc: "Fresh dairy order via PhonePe" },
    { category: "Medicine", name: "Apollo Pharmacy", min: 80, max: 260, step: 10, desc: "Vitamins and OTC pharmacy bill via PhonePe" },
    { category: "Entertainment", name: "PVR Movie Ticket", min: 180, max: 340, step: 10, desc: "Weekend cinema ticket booked online" },
    { category: "Entertainment", name: "Spotify Premium", min: 119, max: 139, step: 10, desc: "Monthly music streaming subscription" },
    { category: "Clothing", name: "Cotton Polo Tee", min: 299, max: 549, step: 50, desc: "Bought casual polo t-shirt online" },
    { category: "Gift", name: "Anniversary Bouquet", min: 220, max: 450, step: 10, desc: "Ordered flowers and greeting card" },
  ],
  Wallet: [
    { category: "Travel", name: "Suburban Rail", min: 10, max: 40, step: 5, desc: "Daily local train ticket from Wallet" },
    { category: "Travel", name: "Metro Smart Card", min: 50, max: 130, step: 10, desc: "Kolkata Metro card recharge from Wallet" },
    { category: "Travel", name: "Shared Auto", min: 15, max: 45, step: 5, desc: "Short commute by shared auto" },
    { category: "Travel", name: "AC Bus Ticket", min: 25, max: 60, step: 5, desc: "City bus fare paid from Wallet" },
    { category: "Food", name: "Luchi & Alur Dom", min: 35, max: 70, step: 5, desc: "Morning breakfast stall from Wallet" },
    { category: "Food", name: "Momos Plate", min: 45, max: 85, step: 5, desc: "Steamed chicken momos from Wallet" },
    { category: "Food", name: "Masala Chai & Toast", min: 20, max: 45, step: 5, desc: "Evening tea break paid from Wallet" },
    { category: "Food", name: "Amul Lassi", min: 25, max: 45, step: 5, desc: "Chilled lassi from local dairy booth" },
    { category: "Food", name: "Samosa & Jalebi", min: 25, max: 60, step: 5, desc: "Evening snacks from sweet shop" },
    { category: "Groceries", name: "Seasonal Sabzi", min: 45, max: 130, step: 5, desc: "Fresh potatoes, tomatoes, and greens" },
    { category: "Groceries", name: "Banana & Apples", min: 50, max: 120, step: 10, desc: "Bought fresh fruits from local vendor" },
    { category: "Household", name: "LED Bulb Pack", min: 65, max: 145, step: 5, desc: "Bought 9W LED bulbs for home" },
    { category: "Personal Care", name: "Neighborhood Salon", min: 70, max: 130, step: 10, desc: "Monthly haircut and trim" },
    { category: "Medicine", name: "Local Chemist", min: 35, max: 105, step: 5, desc: "Pain balm and paracetamol strips" },
  ],
  Cash: [
    { category: "Food", name: "Phuchka & Churmur", min: 20, max: 60, step: 5, desc: "Evening street snacks paid in Cash" },
    { category: "Food", name: "Local Bakery Loaf", min: 30, max: 75, step: 5, desc: "Fresh brown bread and butter biscuits" },
    { category: "Groceries", name: "Morning Fish Market", min: 80, max: 180, step: 10, desc: "Fresh rohu fish and greens in Cash" },
    { category: "Travel", name: "Cycle Rickshaw", min: 20, max: 50, step: 5, desc: "Short neighborhood rickshaw ride" },
    { category: "Household", name: "Ironing & Laundry", min: 30, max: 85, step: 5, desc: "Clothes pressing charges paid in Cash" },
    { category: "Household", name: "Hardware & Tape", min: 25, max: 95, step: 5, desc: "Small electrical tape and hooks" },
  ],
};

const INCOME_TEMPLATES = {
  PhonePe: [
    { category: "Freelance", name: "UI Design Sprint", min: 1800, max: 3600, step: 100, desc: "Freelance landing page milestone in PhonePe" },
    { category: "Income", name: "Serpclix Payout", min: 700, max: 1650, step: 25, desc: "Monthly online micro-task payout to PhonePe" },
    { category: "Income", name: "UserTesting Reward", min: 850, max: 1850, step: 50, desc: "Usability feedback payout received in PhonePe" },
    { category: "Allowance", name: "Monthly Allowance", min: 1200, max: 2400, step: 100, desc: "Monthly personal allowance in PhonePe" },
    { category: "Bonus", name: "UPI Cashback Reward", min: 450, max: 1100, step: 50, desc: "App referral bonus and cashback in PhonePe" },
  ],
  Wallet: [
    { category: "Allowance", name: "Pocket Allowance", min: 300, max: 700, step: 50, desc: "Regular pocket allowance added to Wallet" },
    { category: "Bonus", name: "Family Gift Cash", min: 200, max: 550, step: 50, desc: "Festive cash gift kept in Wallet" },
    { category: "Income", name: "Weekend Tuition", min: 350, max: 750, step: 50, desc: "Part-time tutoring fee received in Wallet" },
  ],
};

const TRANSFER_TEMPLATES = [
  { from: "PhonePe", to: "Wallet", name: "Wallet Top-up", min: 300, max: 550, step: 50, desc: "Transfer from PhonePe to Wallet for daily travel" },
  { from: "PhonePe", to: "Wallet", name: "Market Allowance", min: 250, max: 450, step: 50, desc: "Moved money from PhonePe to Wallet for groceries" },
  { from: "Wallet", to: "Cash", name: "Small Change Cash", min: 100, max: 250, step: 50, desc: "Moved cash from Wallet for local market shopping" },
  { from: "PhonePe", to: "Cash", name: "ATM Withdrawal", min: 150, max: 350, step: 50, desc: "Cash withdrawn from PhonePe linked bank at ATM" },
];

export function generateDemoTransactions() {
  const rand = createSeededRandom(20261212);
  const rows = [];

  // Helper to spread entries evenly across 150 days (5 months) with slight jitter
  function spreadDay(index, total) {
    const base = Math.floor((index / total) * 149);
    const jitter = Math.floor(rand() * 3) - 1;
    return Math.min(149, Math.max(0, base + jitter));
  }

  // 1. 50 Income entries (35 PhonePe, 15 Wallet)
  for (let i = 0; i < 50; i++) {
    const account = i < 35 ? "PhonePe" : "Wallet";
    const tpl = pick(rand, INCOME_TEMPLATES[account]);
    rows.push({
      date: formatLocalDate(spreadDay(i, 50)),
      transaction_type: "income",
      amount: randAmount(rand, tpl.min, tpl.max, tpl.step),
      category: tpl.category,
      transaction_name: tpl.name,
      from_account: "",
      to_account: account,
      transaction_description: tpl.desc,
    });
  }

  // 2. 50 Transfer entries (25 PhonePe->Wallet, 15 Wallet->Cash, 10 PhonePe->Cash)
  for (let i = 0; i < 50; i++) {
    let tpl;
    if (i < 25) {
      tpl = i % 2 === 0 ? TRANSFER_TEMPLATES[0] : TRANSFER_TEMPLATES[1];
    } else if (i < 40) {
      tpl = TRANSFER_TEMPLATES[2];
    } else {
      tpl = TRANSFER_TEMPLATES[3];
    }

    rows.push({
      date: formatLocalDate(spreadDay(i, 50)),
      transaction_type: "transfer",
      amount: randAmount(rand, tpl.min, tpl.max, tpl.step),
      category: "Transfer",
      transaction_name: tpl.name,
      from_account: tpl.from,
      to_account: tpl.to,
      transaction_description: tpl.desc,
    });
  }

  // 3. 400 Expense entries (155 PhonePe, 185 Wallet, 60 Cash)
  for (let i = 0; i < 400; i++) {
    let account = "Wallet";
    if (i < 155) account = "PhonePe";
    else if (i >= 340) account = "Cash";

    const tpl = pick(rand, EXPENSE_TEMPLATES[account]);
    rows.push({
      date: formatLocalDate(spreadDay(i, 400)),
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

  // 2. Generate 500 rows covering 5 months & insert in batches of 100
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
