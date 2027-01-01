"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { isSafeAvatarUrl } from "@/lib/url";
import { LogOut } from "lucide-react";

export default function UserHeader() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const router = useRouter();
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [profile, setProfile] = useState<{
    full_name: string;
    target_role: string;
    avatar_url?: string;
  }>({
    full_name: "User",
    target_role: "Candidate",
    avatar_url: "",
  });

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      const { data } = await supabase
        .from("profiles")
        .select("full_name, target_role, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (data && active) {
        const safeAvatar = isSafeAvatarUrl(data.avatar_url) ? data.avatar_url : "";
        setProfile({
          full_name: data.full_name || "User",
          target_role: data.target_role || "Candidate",
          avatar_url: safeAvatar,
        });
      }
    };

    void fetchProfile();
    return () => {
      active = false;
    };
  }, [supabase, pathname]);

  useEffect(() => {
    if (!showDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showDropdown]);

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "AU";

  const handleLogout = async () => {
    setShowDropdown(false);
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/10 bg-[#f0f0f0]/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
      <Link href="/dashboard" className="flex items-center gap-3 group">
        <img
          src="/logo.png"
          alt="Authin Logo"
          className="h-8 w-8 rounded-full border border-black/15 bg-white object-contain lg:hidden"
        />
        <div className="flex items-baseline gap-2.5">
          <span className="text-lg font-bold tracking-[-0.04em] uppercase text-black group-hover:opacity-75 transition-opacity">
            Authin
          </span>
          <span className="hidden sm:inline font-hand text-lg text-black/60 leading-none">
            Workspace
          </span>
        </div>
      </Link>

      <div className="flex items-center gap-3">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={showDropdown}
            onClick={() => setShowDropdown((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-full border border-black/15 bg-white pl-1.5 pr-3.5 py-1 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:border-black/30 transition-colors cursor-pointer"
          >
            <div className="h-8 w-8 overflow-hidden rounded-full bg-[#c4f041]">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-black">
                  {initials}
                </div>
              )}
            </div>
            <div className="hidden leading-tight md:block text-left">
              <p className="text-xs font-semibold text-black">{profile.full_name}</p>
              <p className="text-[10px] font-mono text-black/60 truncate max-w-[140px]">
                {profile.target_role}
              </p>
            </div>
          </button>

          {showDropdown && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2.5 w-56 rounded-[20px] border border-black/10 bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)] z-50"
            >
              <p className="text-sm font-semibold text-black truncate">{profile.full_name}</p>
              <p className="text-xs font-mono text-black/60 mb-4 truncate">{profile.target_role}</p>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowDropdown(false);
                  router.push("/settings");
                }}
                className="w-full rounded-full bg-black py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
              >
                Edit profile &amp; billing
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          title="Log Out"
          aria-label="Log Out"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 bg-white text-black/75 hover:bg-black hover:text-white hover:border-black transition-colors cursor-pointer"
        >
          <LogOut size={16} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
