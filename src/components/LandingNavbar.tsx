"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import LoopsiiButton from "@/components/LoopsiiButton";

export default function LandingNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(94%,1140px)] flex items-center justify-between rounded-full border border-black/20 bg-[#f0f0f0]/80 backdrop-blur-md px-4 md:px-6 py-2.5 shadow-[0_4px_30px_rgba(0,0,0,0.04)] transition-all">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.png"
            alt="Authin Logo"
            className="h-8 w-8 rounded-full border border-black/15 object-contain bg-white"
          />
          <span className="text-lg font-bold tracking-[-0.04em] text-black uppercase">
            Authin
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 text-sm font-medium tracking-[-0.02em] text-black/80 md:flex">
          <Link href="#about" className="hover:text-black transition-colors">
            Why Authin
          </Link>
          <Link href="#platform" className="hover:text-black transition-colors">
            Features
          </Link>
          <Link href="#pricing" className="hover:text-black transition-colors">
            Pricing
          </Link>
          <Link href="#faq" className="hover:text-black transition-colors">
            FAQ
          </Link>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/login"
            className="text-sm font-medium tracking-[-0.02em] text-black/80 hover:text-black transition-colors px-2"
          >
            Login
          </Link>
          <LoopsiiButton href="/signup" size="sm">
            Sign up for free
          </LoopsiiButton>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white text-black md:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
        </button>
      </nav>

      {/* Mobile Floating Sheet */}
      {isMenuOpen && (
        <div className="fixed inset-x-4 top-20 z-40 rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.08)] md:hidden">
          <div className="flex flex-col gap-1 text-base font-medium tracking-[-0.02em] text-black">
            <Link
              href="#about"
              className="py-3 border-b border-black/10"
              onClick={() => setIsMenuOpen(false)}
            >
              Why Authin
            </Link>
            <Link
              href="#platform"
              className="py-3 border-b border-black/10"
              onClick={() => setIsMenuOpen(false)}
            >
              Features
            </Link>
            <Link
              href="#pricing"
              className="py-3 border-b border-black/10"
              onClick={() => setIsMenuOpen(false)}
            >
              Pricing
            </Link>
            <Link
              href="#faq"
              className="py-3 border-b border-black/10"
              onClick={() => setIsMenuOpen(false)}
            >
              FAQ
            </Link>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="w-full rounded-full border border-black/20 bg-white py-3 text-center text-sm font-semibold text-black"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => setIsMenuOpen(false)}
                className="w-full rounded-full bg-black py-3 text-center text-sm font-semibold text-white"
              >
                Sign up for free
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
