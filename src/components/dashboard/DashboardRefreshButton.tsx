"use client";

import { useState, useTransition } from "react";
import { RotateCcw } from "lucide-react";
import { useDashboardRefresh } from "@/hooks/useDashboardRefresh";

interface Props {
  label?: string;
  extraKeys?: string[];
  className?: string;
}

export const DashboardRefreshButton = ({
  label = "Refresh metrics",
  extraKeys = [],
  className = "",
}: Props) => {
  const { refreshDashboard } = useDashboardRefresh();
  const [pending, startTransition] = useTransition();
  const [manualLoading, setManualLoading] = useState(false);
  const isLoading = pending || manualLoading;

  const handleRefresh = () => {
    setManualLoading(true);
    startTransition(async () => {
      await refreshDashboard(extraKeys);
      setManualLoading(false);
    });
  };

  return (
    <button
      onClick={handleRefresh}
      disabled={isLoading}
      className={`inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs text-white transition hover:border-sky-300 ${className}`}
    >
      <RotateCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
      {label}
    </button>
  );
};

