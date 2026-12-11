import { useMemo, useState } from "react";
import RecentActivityCard from "./RecentActivityCard";
import HistoryFilters from "./HistoryFilters";
import MobileTransactionList from "./MobileTransactionList";
import DesktopTransactionTable from "./DesktopTransactionTable";

export default function HistoryTab({ transactions, loading, error, onDelete }) {
  const [filterType, setFilterType] = useState("all");
  const [filterAccount, setFilterAccount] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const recentFive = useMemo(() => transactions.slice(0, 5), [transactions]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return transactions.filter((tx) => {
      const type = String(tx.transaction_type || "").toLowerCase();
      const matchesType = filterType === "all" || type === filterType;
      const matchesAccount =
        filterAccount === "all" ||
        tx.from_account === filterAccount ||
        tx.to_account === filterAccount;

      if (!matchesType || !matchesAccount) return false;
      if (!query) return true;

      const searchable = [
        tx.date,
        tx.category,
        tx.transaction_name,
        tx.from_account,
        tx.to_account,
        tx.transaction_description,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [transactions, filterType, filterAccount, searchQuery]);

  return (
    <div className="flex flex-col gap-5">
      {!loading && !error && <RecentActivityCard recentFive={recentFive} />}

      <HistoryFilters
        shownCount={filtered.length}
        totalCount={transactions.length}
        searchQuery={searchQuery}
        filterAccount={filterAccount}
        filterType={filterType}
        onSearchChange={setSearchQuery}
        onAccountChange={setFilterAccount}
        onTypeChange={setFilterType}
      />

      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          Loading transactions...
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-8 text-center text-sm text-rose-600 dark:text-rose-400">
          Error: {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No matching transactions found.
        </div>
      ) : (
        <>
          <MobileTransactionList transactions={filtered} onDelete={onDelete} />
          <DesktopTransactionTable
            transactions={filtered}
            onDelete={onDelete}
          />
        </>
      )}
    </div>
  );
}