"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Briefcase,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LineChart,
  Moon,
  School,
  Sun,
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/theme-provider";
import { LogoutButton } from "@/components/logout-button";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Student Profile", icon: UserCircle },
  { href: "/skill-alignment", label: "Skill Alignment", icon: LineChart },
  { href: "/internships", label: "Internship Listings", icon: Briefcase },
  { href: "/professor-posts", label: "Professor Postings", icon: School },
  { href: "/resume", label: "Resume Generator", icon: FileText },
  { href: "/progress", label: "Progress Tracking", icon: ClipboardList },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-zinc-200/80 bg-zinc-50/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="flex items-center gap-2 px-5 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-sm font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
          IM
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">InternMatch AI</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Career cockpit</p>
        </div>
      </div>
      <Separator />
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="block rounded-lg">
              <motion.div
                layout
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                    : "text-zinc-600 hover:bg-white/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-100",
                )}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-80" />
                {item.label}
              </motion.div>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 p-3">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => toggle()}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </Button>
        <LogoutButton />
      </div>
    </aside>
  );
}
