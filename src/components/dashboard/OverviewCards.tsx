"use client";

import useSWR from "swr";
import { motion } from "framer-motion";
import {
  Users,
  GraduationCap,
  Wallet,
  Coins,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const cardConfig = [
  {
    key: "students",
    label: "Active students",
    icon: Users,
    formatter: (value: number) => value.toLocaleString(),
  },
  {
    key: "teachers",
    label: "Teachers",
    icon: GraduationCap,
    formatter: (value: number) => value.toLocaleString(),
  },
  {
    key: "feeCollected",
    label: "Fee collected",
    icon: Wallet,
    formatter: formatCurrency,
  },
  {
    key: "feeOutstanding",
    label: "Outstanding",
    icon: AlertTriangle,
    formatter: formatCurrency,
  },
  {
    key: "totalExpenses",
    label: "Expenses",
    icon: Coins,
    formatter: formatCurrency,
  },
  {
    key: "net",
    label: "Net profit",
    icon: ArrowUpRight,
    formatter: formatCurrency,
  },
] as const;

export const OverviewCards = () => {
  const { data, isLoading } = useSWR("/api/dashboard/overview");

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {cardConfig.map((card, index) => {
        const Icon = card.icon;
        const value = data ? data[card.key] ?? 0 : 0;
        return (
          <motion.div
            key={card.key}
            className="rounded-3xl border border-white/5 bg-slate-900/60 p-5 shadow-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                  {card.label}
                </p>
                <p className="mt-3 text-2xl font-semibold text-white">
                  {isLoading ? "..." : card.formatter(value)}
                </p>
              </div>
              <span className="rounded-2xl bg-white/5 p-3 text-sky-300">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

