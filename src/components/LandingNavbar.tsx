"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import LoopsiiButton from "@/components/LoopsiiButton";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

const NAV_ITEMS = [
  { label: "Why Authin", href: "/#about" },
  { label: "Features", href: "/#platform" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
];

export default function LandingNavbar() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsCompact(window.scrollY > 60);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (active && data.user) setIsSignedIn(true);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [supabase]);

  return (
    <>
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 overflow-hidden flex items-center justify-between rounded-full border backdrop-blur-md px-4 md:px-6 py-2.5 transition-[width,max-width,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCompact
            ? "w-[min(92%,840px)] bg-white/88 border-black/15 shadow-[0_10px_36px_rgba(0,0,0,0.09)]"
            : "w-[min(94%,1140px)] bg-[#f0f0f0]/80 border-black/20 shadow-[0_4px_30px_rgba(0,0,0,0.04)]"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <motion.img
            src="/logo.png"
            alt="Authin Logo"
            whileHover={{ rotate: -10, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="h-8 w-8 rounded-full border border-black/15 object-contain bg-white"
          />
          <span className="text-lg font-bold tracking-[-0.04em] text-black uppercase">
            Authin
          </span>
        </Link>

        {/* Desktop Links with gliding hover pill */}
        <div
          className="hidden items-center gap-1 text-sm font-medium tracking-[-0.02em] text-black/80 md:flex"
          onMouseLeave={() => setHoveredHref(null)}
        >
          {NAV_ITEMS.map((item) => {
            const isHovered = hoveredHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredHref(item.href)}
                className={`relative px-3.5 py-1.5 rounded-full transition-colors ${
                  isHovered ? "text-black" : "text-black/75 hover:text-black"
                }`}
              >
                {isHovered && (
                  <motion.span
                    layoutId="landing-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#c4f041]/70"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isSignedIn ? (
            <LoopsiiButton href="/dashboard" size="sm">
              Go to Dashboard
            </LoopsiiButton>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium tracking-[-0.02em] text-black/80 hover:text-black transition-colors px-2"
              >
                Login
              </Link>
              <LoopsiiButton href="/signup" size="sm">
                {isCompact ? "Start free" : "Sign up for free"}
              </LoopsiiButton>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white text-black md:hidden active:scale-95 transition-transform cursor-pointer"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isMenuOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <X size={18} strokeWidth={2} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <Menu size={18} strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Scroll Progress Hairline along bottom edge */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#c4f041]"
        />
      </motion.nav>

      {/* Mobile Floating Sheet */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-30 bg-black/15 backdrop-blur-[2px] md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="fixed inset-x-4 top-20 z-40 rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.08)] md:hidden"
            >
              <div className="flex flex-col gap-1 text-base font-medium tracking-[-0.02em] text-black">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx }}
                  >
                    <Link
                      href={item.href}
                      className="block py-3 border-b border-black/10"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
                <div className="mt-5 flex flex-col gap-3">
                  {isSignedIn ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full rounded-full bg-black py-3 text-center text-sm font-semibold text-white active:scale-[0.98] transition-transform"
                    >
                      Go to Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="w-full rounded-full border border-black/20 bg-white py-3 text-center text-sm font-semibold text-black active:scale-[0.98] transition-transform"
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        onClick={() => setIsMenuOpen(false)}
                        className="w-full rounded-full bg-black py-3 text-center text-sm font-semibold text-white active:scale-[0.98] transition-transform"
                      >
                        Sign up for free
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
