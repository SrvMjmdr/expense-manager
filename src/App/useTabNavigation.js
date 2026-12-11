import { useEffect, useState } from "react";

export function useTabNavigation() {
  // Always open on Dashboard first, UNLESS launched via Android Share Target
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get("shared") === "1" ||
      params.get("share_error") === "1" ||
      params.get("tab") === "entry"
    ) {
      return "entry";
    }
    return "dashboard";
  });

  // Sync base history state & handle Android back gesture across tabs
  useEffect(() => {
    if (!window.history.state?.view) {
      window.history.replaceState({ view: "tab", tab: activeTab }, "");
    }

    function handlePopState(e) {
      const state = e.state;
      // Ignore pops handled by AiEntryTab overlays (box / calculator / scanModal) or Settings
      if (
        state?.view === "box" ||
        state?.view === "calc" ||
        state?.view === "scanModal" ||
        state?.view === "settings"
      ) {
        return;
      }

      if (state?.view === "tab" && state.tab) {
        setActiveTab(state.tab);
      } else {
        setActiveTab("dashboard");
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigateToTab(nextTab) {
    if (nextTab === activeTab) return;

    if (nextTab === "dashboard") {
      if (window.history.state?.pushedFromDashboard) {
        window.history.back();
        return;
      }
      window.history.replaceState({ view: "tab", tab: "dashboard" }, "");
      setActiveTab("dashboard");
      return;
    }

    if (activeTab === "dashboard") {
      window.history.pushState(
        { view: "tab", tab: nextTab, pushedFromDashboard: true },
        ""
      );
    } else {
      window.history.replaceState(
        {
          view: "tab",
          tab: nextTab,
          pushedFromDashboard: Boolean(
            window.history.state?.pushedFromDashboard
          ),
        },
        ""
      );
    }
    setActiveTab(nextTab);
  }

  return { activeTab, setActiveTab, navigateToTab };
}