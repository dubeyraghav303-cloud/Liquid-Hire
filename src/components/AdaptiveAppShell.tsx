"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { AppDesktopSidebar, AppMobileBottomNav } from "@/components/AppSidebar";
import UserHeader from "@/components/UserHeader";
import LandingNavbar from "@/components/LandingNavbar";

type AdaptiveAppShellProps = {
  children: (ctx: { isAuthenticated: boolean; userId: string | null }) => ReactNode;
};

export default function AdaptiveAppShell({ children }: AdaptiveAppShellProps) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        setUserId(data.user?.id ?? null);
        setChecked(true);
      })
      .catch(() => {
        if (!active) return;
        setUserId(null);
        setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [supabase]);

  const isAuthenticated = Boolean(userId);

  if (checked && isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f0f0f0] text-black selection:bg-[#c4f041] selection:text-black">
        <div className="flex min-h-screen">
          <AppDesktopSidebar />
          <div className="flex flex-1 flex-col min-w-0">
            <UserHeader />
            <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-28 pt-6 lg:pb-12 loopsii-grid-paper">
              {children({ isAuthenticated: true, userId })}
            </main>
          </div>
          <AppMobileBottomNav />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f0f0] loopsii-grid-paper text-black selection:bg-[#c4f041] selection:text-black">
      <LandingNavbar />
      <main className="px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {children({ isAuthenticated: false, userId: null })}
      </main>
    </div>
  );
}
