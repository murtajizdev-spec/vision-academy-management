"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { signOut } from "next-auth/react";
import { Search, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { ChangePasswordSheet } from "@/components/account/ChangePasswordSheet";
import { MobileNav } from "@/components/layout/MobileNav";

const titles: Record<string, string> = {
  "/dashboard": "Control Room",
  "/students": "Admissions",
  "/fees": "Fee Submission",
  "/teachers": "Faculty Hub",
  "/expenses": "Expense Control",
  "/reports": "Insights & Profit",
};

export const TopBar = ({ user }: { user?: { name?: string | null } }) => {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const title = titles[pathname ?? "/dashboard"] ?? "Control Room";

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/80 backdrop-blur">
      <div className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-semibold text-white"
          >
            {title}
          </motion.h1>
        </div>

        <div className="flex flex-1 items-center gap-3 md:justify-end">
          <MobileNav />
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Global search (students, teachers, slips...)"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && search.trim()) {
                  toast(`Quick search is coming soon: ${search}`);
                }
              }}
              className="w-full rounded-full border border-white/10 bg-slate-900/60 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <ChangePasswordSheet />

          <button
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-2 text-xs text-slate-400">
        Logged in as <span className="text-white">{user?.name ?? "Admin"}</span>
      </div>
    </header>
  );
};

