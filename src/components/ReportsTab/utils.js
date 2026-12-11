export const DEFAULT_OPENING = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const BADGE_STYLES = {
  income:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20",
  expense:
    "bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20",
  transfer:
    "bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20",
};

export const AMOUNT_STYLES = {
  income: "text-emerald-600 dark:text-emerald-400 font-bold",
  expense: "text-rose-600 dark:text-rose-400 font-bold",
  transfer: "text-sky-600 dark:text-sky-400 font-bold",
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

// Compact number formatter so Income / Expense / Net stay readable inside mobile calendar cells
export function formatCompactNum(value) {
  const abs = Math.abs(Number(value) || 0);
  if (abs >= 100000) return `${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) {
    const k = abs / 1000;
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return Number.isInteger(abs) ? String(abs) : abs.toFixed(0);
}

export function getTodayParts() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const day = now.getDate();
  const ymd = `${year}-${String(month + 1).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
  return { year, month, day, ymd };
}

export function formatReadableDate(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}