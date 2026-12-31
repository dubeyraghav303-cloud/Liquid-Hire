import type { ReactNode } from "react";
import { AppDesktopSidebar, AppMobileBottomNav } from "@/components/AppSidebar";
import UserHeader from "@/components/UserHeader";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black selection:bg-[#c4f041] selection:text-black">
      <div className="flex min-h-screen">
        <AppDesktopSidebar />

        <div className="flex flex-1 flex-col min-w-0">
          <UserHeader />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-28 pt-6 lg:pb-12">{children}</main>
        </div>

        <AppMobileBottomNav />
      </div>
    </div>
  );
}
