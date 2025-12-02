import {
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  Users,
  Wallet,
} from "lucide-react";

export const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: Users },
  { label: "Fees & Slips", href: "/fees", icon: ClipboardList },
  { label: "Teachers", href: "/teachers", icon: GraduationCap },
  { label: "Expenses", href: "/expenses", icon: Wallet },
  { label: "Reports", href: "/reports", icon: LineChart },
];

