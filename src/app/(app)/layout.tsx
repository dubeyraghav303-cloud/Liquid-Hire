import Link from "next/link";
import { Briefcase, Flame, Home, Kanban, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { NAV_LINKS } from "@/lib/mockData";
import UserHeader from "@/components/UserHeader";

const iconMap: Record<string, ReactNode> = {
  home: <Home size={20} strokeWidth={2} />,
  settings: <Settings size={20} strokeWidth={2} />,
  briefcase: <Briefcase size={20} strokeWidth={2} />,
  kanban: <Kanban size={20} strokeWidth={2} />,
  flame: <Flame size={20} strokeWidth={2} />,
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black selection:bg-[#c4f041] selection:text-black">
      <div className="flex min-h-screen">
        {/* Sleek Floating Vertical Rail (Desktop) */}
        <aside className="hidden lg:flex w-20 flex-col items-center gap-6 py-6 my-4 ml-4 rounded-[28px] bg-white border border-black/8 shadow-[0_4px_35px_rgba(0,0,0,0.04)] sticky top-4 h-[calc(100vh-32px)] z-40">
          <Link href="/dashboard" className="shrink-0">
            <img
              src="/logo.png"
              alt="Authin Logo"
              className="h-10 w-10 rounded-full border border-black/15 object-contain bg-[#f7f7f5]"
            />
          </Link>
          <div className="flex-1 flex flex-col items-center gap-2.5 w-full px-3 mt-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                className="flex h-11 w-11 items-center justify-center rounded-full text-black/65 transition-all duration-200 hover:bg-[#c4f041] hover:text-black"
              >
                {iconMap[item.icon]}
              </Link>
            ))}
          </div>
        </aside>

        <div className="flex flex-1 flex-col min-w-0">
          <UserHeader />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-28 pt-6 lg:pb-12">{children}</main>
        </div>

        {/* Floating Frosted Bottom Pill Navigation (Mobile) */}
        <nav className="fixed inset-x-4 bottom-3 z-50 flex justify-around rounded-full border border-black/15 bg-white/90 backdrop-blur-md p-2 shadow-[0_12px_36px_rgba(0,0,0,0.1)] lg:hidden">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              className="flex h-11 w-11 items-center justify-center rounded-full text-black/70 transition-colors hover:bg-[#c4f041] hover:text-black"
            >
              {iconMap[item.icon]}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
