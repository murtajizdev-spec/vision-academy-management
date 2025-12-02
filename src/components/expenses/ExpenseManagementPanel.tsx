"use client";

import useSWR from "swr";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { ExpenseForm } from "./ExpenseForm";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { DashboardOverview, ExpenseDTO } from "@/types/models";
import { useDashboardRefresh } from "@/hooks/useDashboardRefresh";
import { DashboardRefreshButton } from "@/components/dashboard/DashboardRefreshButton";

export const ExpenseManagementPanel = () => {
  const {
    data: expenses,
    mutate: mutateExpenses,
    isLoading,
  } = useSWR<ExpenseDTO[]>("/api/expenses");
  const {
    data: overview,
  } = useSWR<DashboardOverview>("/api/dashboard/overview");
  const { refreshDashboard } = useDashboardRefresh();

  const totals = useMemo(() => {
    if (!expenses) {
      return { total: 0, categories: {} as Record<string, number> };
    }
    const categories: Record<string, number> = {};
    let total = 0;
    expenses.forEach((expense) => {
      total += expense.amount;
      categories[expense.category] =
        (categories[expense.category] || 0) + expense.amount;
    });
    return { total, categories };
  }, [expenses]);

  const profit =
    (overview?.feeCollected ?? 0) - totals.total;

  const handleDelete = async (id: string) => {
    const promise = fetch(`/api/expenses/${id}`, {
      method: "DELETE",
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error ?? "Failed to delete expense");
      }
    });
    toast.promise(promise, {
      loading: "Removing expense...",
      success: "Expense deleted",
      error: (err) => err.message,
    });
    try {
      await promise;
      await Promise.all([
        mutateExpenses(),
        refreshDashboard(["/api/expenses"]),
      ]);
    } catch {
      //
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr,2fr]">
        <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Add expense
            </p>
            <h3 className="text-xl font-semibold text-white">
              Track operational spend
            </h3>
          </div>
          <div className="mt-6">
            <ExpenseForm
              onSuccess={async () => {
                await Promise.all([
                  mutateExpenses(),
                  refreshDashboard(["/api/expenses"]),
                ]);
              }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                Expense summary
              </p>
              <h3 className="text-xl font-semibold text-white">
                {formatCurrency(totals.total)}
              </h3>
            </div>
            <div className="text-right text-xs text-slate-400">
              <p>Net profit</p>
              <p className={profit >= 0 ? "text-emerald-300" : "text-rose-300"}>
                {formatCurrency(profit)}
              </p>
              <DashboardRefreshButton
                className="mt-2"
                label="Refresh overview"
                extraKeys={["/api/expenses"]}
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {Object.entries(totals.categories).map(([category, amount]) => (
              <div
                key={category}
                className="rounded-2xl border border-white/5 bg-slate-950/40 p-4"
              >
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                  {category}
                </p>
                <p className="text-lg font-semibold text-white">
                  {formatCurrency(amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
          Recent expenses
        </p>
        <div className="mt-4 space-y-3 max-h-[420px] overflow-y-auto pr-2">
          {isLoading && <p className="text-sm text-slate-400">Loading expenses...</p>}
          {!isLoading &&
            (expenses ?? []).map((expense) => (
              <motion.div
                key={expense._id}
                className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div>
                  <p className="text-white">{expense.title}</p>
                  <p className="text-xs text-slate-400">
                    {expense.category} · {format(new Date(expense.incurredOn), "PPP")}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-white">
                  <span>{formatCurrency(expense.amount)}</span>
                  <button
                    className="rounded-full border border-white/10 p-2 text-rose-300"
                    onClick={() => handleDelete(expense._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          {!isLoading && (expenses ?? []).length === 0 && (
            <p className="text-sm text-slate-400">
              No expenses recorded yet. Salaries will appear automatically here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

