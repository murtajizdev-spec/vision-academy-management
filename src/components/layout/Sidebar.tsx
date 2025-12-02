"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard } from "lucide-react";
import { navItems } from "./nav-items";

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-white/5 bg-slate-900/50 p-6 lg:flex">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-2xl bg-sky-500/20 p-2 text-sky-300">
          <LayoutDashboard className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Vision
          </p>
          <p className="text-lg font-semibold text-white">Academy</p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative inline-flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:text-white"
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-white/10"
                  transition={{ type: "spring", stiffness: 260, damping: 25 }}
                />
              )}
              <item.icon className="relative z-10 h-5 w-5" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

