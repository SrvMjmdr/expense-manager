import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  BarChart3,
  History,
} from "lucide-react";

export const SHARE_CACHE = "expense-ai-share-cache";
export const SHARED_IMAGE_KEY = "/shared-receipt-image";

export const TABS = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Dash", Icon: LayoutDashboard },
  { id: "reports", label: "Reports", shortLabel: "Reports", Icon: CalendarDays },
  { id: "entry", label: "AI Entry", shortLabel: "AI Entry", Icon: Sparkles },
  { id: "statistics", label: "Statistics", shortLabel: "Stats", Icon: BarChart3 },
  { id: "history", label: "History", shortLabel: "History", Icon: History },
];