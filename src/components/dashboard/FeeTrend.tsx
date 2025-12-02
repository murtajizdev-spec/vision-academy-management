"use client";

import useSWR from "swr";
import { motion } from "framer-motion";
import { formatCurrency, monthLabel } from "@/lib/utils";
import { FeeSummaryDTO } from "@/types/models";

export const FeeTrend = () => {
  const { data, isLoading } = useSWR<FeeSummaryDTO>("/api/fees/summary");

  const breakdown = data?.breakdown?.slice(0, 6) ?? [];

  return (
    <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
            Revenue Trend
          </p>
          <h3 className="mt-1 text-xl font-semibold text-white">
            Fee collection (last 6 months)
          </h3>
        </div>
        {data && (
          <div className="text-right text-sm text-slate-400">
            <p>Total collected</p>
            <p className="text-white">{formatCurrency(data.overall.collected)}</p>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {isLoading &&
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-2xl bg-white/5 p-4">
              <div className="h-3 w-1/2 rounded bg-white/10" />
            </div>
          ))}

        {!isLoading &&
          breakdown.map((item) => {
            const collectedRatio =
              item.collected /
              (item.collected + Math.max(item.outstanding, 1));
            return (
              <motion.div
                key={`${item._id.year}-${item._id.month}`}
                className="rounded-2xl border border-white/5 bg-slate-950/40 p-4"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">
                      {monthLabel(item._id.month, item._id.year)}
                    </p>
                    <p className="text-lg font-semibold text-white">
                      {formatCurrency(item.collected)}
                    </p>
                  </div>
                  <p className="text-xs text-rose-300">
                    Outstanding {formatCurrency(item.outstanding)}
                  </p>
                </div>
                <div className="mt-4 h-3 rounded-full bg-white/5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(collectedRatio * 100, 100)}%` }}
                  />
                </div>
              </motion.div>
            );
          })}
      </div>
    </div>
  );
};

