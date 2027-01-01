"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Flame, Home, Kanban, Settings } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { NAV_LINKS } from "@/lib/mockData";

const iconMap: Record<string, ReactNode> = {
  home: <Home size={20} strokeWidth={2} />,
  settings: <Settings size={20} strokeWidth={2} />,
  briefcase: <Briefcase size={20} strokeWidth={2} />,
  kanban: <Kanban size={20} strokeWidth={2} />,
  flame: <Flame size={20} strokeWidth={2} />,
};

const shortLabelMap: Record<string, string> = {
  Dashboard: "Home",
  Jobs: "Jobs",
  Applications: "Tracker",
  Roast: "Roast",
  Settings: "Settings",
};

function isLinkActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/dashboard") {
    return (
      pathname === "/dashboard" ||
      pathname.startsWith("/report/") ||
      pathname.startsWith("/interview/")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppDesktopSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-20 flex-col items-center gap-6 py-6 my-4 ml-4 rounded-[28px] bg-white border border-black/8 shadow-[0_4px_35px_rgba(0,0,0,0.04)] sticky top-4 h-[calc(100vh-32px)] z-40">
      <Link href="/dashboard" className="shrink-0 group" aria-label="Authin Dashboard">
        <motion.img
          src="/logo.png"
          alt="Authin Logo"
          whileHover={{ rotate: -8, scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
          className="h-10 w-10 rounded-full border border-black/15 object-contain bg-[#f7f7f5]"
        />
      </Link>
      <div className="flex-1 flex flex-col items-center gap-2.5 w-full px-3 mt-2">
        {NAV_LINKS.map((item) => {
          const active = isLinkActive(pathname, item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 ${
                active ? "text-black" : "text-black/60 hover:text-black"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="app-nav-active-desktop"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#c4f041] shadow-[0_2px_10px_rgba(196,240,65,0.45)]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                {iconMap[item.icon]}
              </span>
              {/* Dark pill tooltip */}
              <span className="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-full bg-black px-3 py-1.5 text-xs font-semibold tracking-[-0.01em] text-white opacity-0 shadow-[0_6px_20px_rgba(0,0,0,0.18)] -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

export function AppMobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-3 bottom-3 z-50 flex justify-around rounded-[28px] border border-black/15 bg-white/95 backdrop-blur-md px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.1)] lg:hidden"
    >
      {NAV_LINKS.map((item) => {
        const active = isLinkActive(pathname, item.href);
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center justify-center rounded-2xl px-3 py-1.5 min-w-[54px] transition-colors ${
              active ? "text-black" : "text-black/65 hover:text-black"
            }`}
          >
            {active && (
              <motion.span
                layoutId="app-nav-active-mobile"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-2xl bg-[#c4f041]"
              />
            )}
            <span className="relative z-10">{iconMap[item.icon]}</span>
            <span className="relative z-10 mt-0.5 text-[10px] font-semibold tracking-tight leading-none">
              {shortLabelMap[item.label] || item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
