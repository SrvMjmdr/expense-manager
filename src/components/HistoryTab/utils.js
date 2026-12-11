export const TYPE_PILLS = [
  { id: "all", label: "All" },
  { id: "expense", label: "Expense" },
  { id: "income", label: "Income" },
  { id: "transfer", label: "Transfer" },
];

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