import { Sparkles, BarChart3, History, ArrowUpRight } from "lucide-react";

export default function QuickActionsSection({ totalCount, onNavigate }) {
  const quickActions = [
    {
      tab: "entry",
      title: "Log with Gemini AI",
      desc: "Type quick shorthand notes into your 5 smart boxes",
      Icon: Sparkles,
      badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      tab: "statistics",
      title: "View Statistics",
      desc: "Explore monthly bar charts, category donut & top spends",
      Icon: BarChart3,
      badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      tab: "history",
      title: "Recent Activity & History",
      desc: `Browse latest activity and all ${totalCount} records`,
      Icon: History,
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {quickActions.map(({ tab, title, desc, Icon, badge }) => (
        <button
          key={tab}
          type="button"
          onClick={() => onNavigate(tab)}
          className="text-left group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-1 hover:border-blue-400/60 transition-all duration-200 cursor-pointer flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {desc}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
        </button>
      ))}
    </section>
  );
}