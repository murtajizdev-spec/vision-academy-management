"use client";

import { useMemo } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import { DownloadCloud, Activity, Users, Wallet } from "lucide-react";
import { formatCurrency, monthLabel } from "@/lib/utils";
import {
  DashboardOverview,
  ExpenseDTO,
  FeeSummaryDTO,
  StudentDTO,
  TeacherDTO,
} from "@/types/models";

export const ReportsPanel = () => {
  const { data: overview } =
    useSWR<DashboardOverview>("/api/dashboard/overview");
  const { data: fees } = useSWR<FeeSummaryDTO>("/api/fees/summary");
  const { data: students } = useSWR<StudentDTO[]>("/api/students");
  const { data: teachers } = useSWR<TeacherDTO[]>("/api/teachers");
  const { data: expenses } = useSWR<ExpenseDTO[]>("/api/expenses");

  const leftStudents =
    students?.filter((student) => student.status === "left").length ?? 0;
  const activeTeachers =
    teachers?.filter((teacher) => teacher.status === "active").length ?? 0;

  const generatedAt = useMemo(() => new Date().toLocaleString(), []);

  const exportReport = () => {
    const rows = [
      ["Metric", "Value"],
      ["Students active", overview?.students ?? 0],
      ["Students left", leftStudents],
      ["Teachers active", activeTeachers],
      ["Fee collected", formatCurrency(overview?.feeCollected ?? 0)],
      ["Fee outstanding", formatCurrency(overview?.feeOutstanding ?? 0)],
      ["Expenses", formatCurrency(overview?.totalExpenses ?? 0)],
      ["Net profit", formatCurrency(overview?.net ?? 0)],
    ];

    (fees?.breakdown ?? []).forEach((item) => {
      rows.push([
        `Fee ${monthLabel(item._id.month, item._id.year)}`,
        formatCurrency(item.collected),
      ]);
    });

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vision-academy-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Intelligence
            </p>
            <h3 className="text-2xl font-semibold text-white">
              Strategic insights snapshot
            </h3>
            <p className="text-sm text-slate-400">
              Updated {generatedAt}
            </p>
          </div>
          <button
            onClick={exportReport}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white"
          >
            <DownloadCloud className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Net profit",
              value: formatCurrency(overview?.net ?? 0),
              icon: Wallet,
            },
            {
              label: "Outstanding fees",
              value: formatCurrency(overview?.feeOutstanding ?? 0),
              icon: Activity,
            },
            {
              label: "Students left",
              value: leftStudents,
              icon: Users,
            },
            {
              label: "Active teachers",
              value: activeTeachers,
              icon: Users,
            },
          ].map((card, index) => (
            <motion.div
              key={card.label}
              className="rounded-2xl border border-white/5 bg-slate-950/40 p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <card.icon className="h-5 w-5 text-sky-300" />
              <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-white">
                {card.value}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
          Monthly fee performance
        </p>
        <div className="mt-4 space-y-3">
          {(fees?.breakdown ?? []).map((item) => (
            <div
              key={`${item._id.year}-${item._id.month}`}
              className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm"
            >
              <p className="text-white">
                {monthLabel(item._id.month, item._id.year)}
              </p>
              <div className="text-right text-xs text-slate-400">
                <p>Collected {formatCurrency(item.collected)}</p>
                <p>Outstanding {formatCurrency(item.outstanding)}</p>
              </div>
            </div>
          ))}
          {(fees?.breakdown ?? []).length === 0 && (
            <p className="text-sm text-slate-400">
              No fee history to display yet.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
          Expense ledger
        </p>
        <div className="mt-4 space-y-2 text-sm">
          {(expenses ?? []).map((expense) => (
            <div
              key={expense._id}
              className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3"
            >
              <div>
                <p className="text-white">{expense.title}</p>
                <p className="text-xs text-slate-400">{expense.category}</p>
              </div>
              <p>{formatCurrency(expense.amount)}</p>
            </div>
          ))}
          {(expenses ?? []).length === 0 && (
            <p className="text-sm text-slate-400">
              No expense records captured yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

