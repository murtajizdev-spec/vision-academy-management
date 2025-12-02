"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Wallet,
  Search,
  ChevronRight,
  Receipt,
  UserCircle2,
  Trash2,
} from "lucide-react";
import { FeePaymentForm } from "./FeePaymentForm";
import { FeeSlipPreview } from "./FeeSlipPreview";
import { SearchableStudentSelect } from "./SearchableStudentSelect";
import { formatCurrency, monthLabel } from "@/lib/utils";
import { FeeRecordDTO, StudentDTO } from "@/types/models";
import { useDashboardRefresh } from "@/hooks/useDashboardRefresh";

export const FeeManagementPanel = () => {
  const { data: students } = useSWR<StudentDTO[]>("/api/students");
  const currentYear = new Date().getFullYear();
  const feeKey = `/api/fees?year=${currentYear}`;
  const {
    data: fees,
    mutate,
    isLoading,
  } = useSWR<FeeRecordDTO[]>(feeKey);

  const [search, setSearch] = useState("");
  const [ledgerStudentId, setLedgerStudentId] = useState<string>("");
  const [slipRecord, setSlipRecord] = useState<FeeRecordDTO | undefined>();
  const { refreshDashboard } = useDashboardRefresh();

  const filteredFees = useMemo(() => {
    if (!fees) return [];
    return fees.filter((fee) => {
      const needle = search.toLowerCase();
      return (
        fee.slipNumber.toLowerCase().includes(needle) ||
        fee.student?.name?.toLowerCase().includes(needle) ||
        fee.student?.admissionNo?.toLowerCase().includes(needle)
      );
    });
  }, [fees, search]);

  const ledgerRecords = useMemo(() => {
    if (!ledgerStudentId || !fees) return [];
    return fees
      .filter((record) => record.student?._id === ledgerStudentId)
      .sort((a, b) => b.year - a.year || b.month - a.month);
  }, [fees, ledgerStudentId]);

  const collective = useMemo(() => {
    if (!fees) return [];
    const map = new Map<
      string,
      { student: StudentDTO; paid: number; outstanding: number }
    >();
    fees.forEach((record) => {
      if (!record.student) return;
      if (!map.has(record.student._id)) {
        map.set(record.student._id, {
          student: record.student,
          paid: 0,
          outstanding: 0,
        });
      }
      const entry = map.get(record.student._id)!;
      entry.paid += record.amountPaid;
      entry.outstanding += Math.max(record.amountDue - record.amountPaid, 0);
    });
    return Array.from(map.values()).sort((a, b) => b.paid - a.paid);
  }, [fees]);

  const totals = useMemo(() => {
    if (!fees) return { paid: 0, outstanding: 0 };
    return fees.reduce(
      (acc: { paid: number; outstanding: number }, record) => {
        acc.paid += record.amountPaid;
        acc.outstanding += Math.max(record.amountDue - record.amountPaid, 0);
        return acc;
      },
      { paid: 0, outstanding: 0 }
    );
  }, [fees]);

  if (!students) {
    return (
      <p className="text-sm text-slate-400">Loading students...</p>
    );
  }

  const refreshAll = async () => {
    await Promise.all([mutate(), refreshDashboard([feeKey])]);
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Delete this fee slip? This action cannot be undone."
    );
    if (!confirmed) return;
    const promise = fetch(`/api/fees/${id}`, { method: "DELETE" }).then(
      async (res) => {
        if (!res.ok) {
          const error = await res.json().catch(() => ({}));
          throw new Error(error.error ?? "Unable to delete slip");
        }
      }
    );
    toast.promise(promise, {
      loading: "Removing slip...",
      success: "Slip deleted",
      error: (err) => err.message,
    });
    try {
      await promise;
      await refreshAll();
    } catch {
      //
    }
  };

  return (
    <div className="space-y-6">
      {slipRecord && (
        <FeeSlipPreview
          record={slipRecord}
          onClose={() => setSlipRecord(undefined)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr,2fr]">
        <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-300">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                Fee submission
              </p>
              <h3 className="text-xl font-semibold text-white">
                Record payment
              </h3>
            </div>
          </div>
          <div className="mt-6">
            <FeePaymentForm
              students={students}
              onSuccess={async (record) => {
                setSlipRecord(record);
                await refreshAll();
              }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                  Net fee status
                </p>
                <h3 className="text-xl font-semibold text-white">
                  {formatCurrency(totals.paid)} collected
                </h3>
                <p className="text-xs text-amber-300">
                  Outstanding {formatCurrency(totals.outstanding)}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p>Auto slip generation active</p>
                <p className="text-emerald-300">No manual work needed</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  placeholder="Search by name / admission no / slip"
                  className="w-full rounded-full border border-white/10 bg-slate-950/40 py-2 pl-10 pr-4 text-sm focus:border-sky-400 focus:outline-none"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-2">
              {isLoading && <p className="text-slate-400 text-sm">Loading fee records...</p>}
              {!isLoading &&
                filteredFees.map((record) => (
                  <motion.div
                    key={record._id}
                    className="rounded-2xl border border-white/5 bg-slate-950/40 p-4 text-sm"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white">{record.student?.name}</p>
                        <p className="text-xs text-slate-400">
                          {monthLabel(record.month, record.year)} ·{" "}
                          {record.student?.admissionNo}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-300">
                          {formatCurrency(record.amountPaid)}
                        </p>
                        <p className="text-xs text-slate-400">
                          Slip {record.slipNumber}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs">
                    <button
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-white"
                      onClick={() => setSlipRecord(record)}
                    >
                      <Receipt className="h-4 w-4" />
                      View slip
                    </button>
                      <button
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-white"
                        onClick={() => setLedgerStudentId(record.student?._id)}
                      >
                        <UserCircle2 className="h-4 w-4" />
                        Ledger
                      </button>
                      <button
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-rose-300"
                        onClick={() => handleDelete(record._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete slip
                      </button>
                      <span className="rounded-full bg-white/5 px-3 py-1 text-slate-400">
                        Status {record.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              {!isLoading && filteredFees.length === 0 && (
                <p className="text-sm text-slate-500">
                  No fee records found for your search.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Individual ledger
            </p>
            <h3 className="text-xl font-semibold text-white">
              Monthly record per student
            </h3>
          </div>
          <div className="w-full md:w-auto">
            <SearchableStudentSelect
              students={students}
              value={ledgerStudentId}
              onChange={setLedgerStudentId}
              placeholder="Search student for ledger..."
            />
          </div>
        </div>

        {ledgerStudentId && (
          <div className="mt-4 space-y-2">
            {ledgerRecords.length === 0 && (
              <p className="text-sm text-slate-400">
                No payments recorded yet for this student.
              </p>
            )}
            {ledgerRecords.map((record) => (
              <div
                key={record._id}
                className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm"
              >
                <div>
                  <p className="text-white">{monthLabel(record.month, record.year)}</p>
                  <p className="text-xs text-slate-400">
                    Due {formatCurrency(record.amountDue)}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-300">
                  <p>Paid {formatCurrency(record.amountPaid)}</p>
                  <p className="text-slate-400">
                    Balance {formatCurrency(Math.max(record.amountDue - record.amountPaid, 0))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Collective record
            </p>
            <h3 className="text-xl font-semibold text-white">
              Fee health per student
            </h3>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {collective.map((entry) => (
            <div
              key={entry.student._id}
              className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <ChevronRight className="h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-white">{entry.student.name}</p>
                  <p className="text-xs text-slate-400">
                    {entry.student.classGroup} · {entry.student.admissionNo}
                  </p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p className="text-emerald-300">
                  Paid {formatCurrency(entry.paid)}
                </p>
                <p className="text-amber-300">
                  Outstanding {formatCurrency(entry.outstanding)}
                </p>
              </div>
            </div>
          ))}
          {collective.length === 0 && (
            <p className="text-sm text-slate-500">
              No fee records yet. Once you record payments, the collective view will update.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

