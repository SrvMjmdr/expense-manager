import { TABS } from "./constants";

export default function MobileBottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]">
      <div className="px-1.5 py-1.5 grid grid-cols-5 gap-1">
        {TABS.map(({ id, shortLabel, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`py-2 px-0.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-semibold cursor-pointer transition-all duration-200 active:scale-95 ${
                active
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-transform duration-200 ${
                  active ? "scale-110" : ""
                }`}
              />
              <span className="truncate max-w-full">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}