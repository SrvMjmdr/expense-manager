import { Smartphone, Wallet, Banknote } from "lucide-react";

export const DONUT_COLORS = [
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#f43f5e", // rose
  "#f59e0b", // amber
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#6366f1", // indigo
];

export const ACCOUNT_BARS = {
  PhonePe: {
    Icon: Smartphone,
    bar: "from-violet-500 to-purple-500",
    text: "text-violet-600 dark:text-violet-400",
  },
  Wallet: {
    Icon: Wallet,
    bar: "from-amber-500 to-orange-500",
    text: "text-amber-600 dark:text-amber-400",
  },
  Cash: {
    Icon: Banknote,
    bar: "from-emerald-500 to-teal-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function formatCompact(value) {
  const num = Number(value) || 0;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  return `₹${num}`;
}

export function formatMonthName(ym) {
  const [year, month] = ym.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export function formatMonthLabel(ym) {
  const [year, month] = ym.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export function formatDayLabel(ymd) {
  const [year, month, day] = ymd.split("-");
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}