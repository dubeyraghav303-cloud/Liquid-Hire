"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type LoopsiiButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "outline";
  disabled?: boolean;
  className?: string;
};

export default function LoopsiiButton({
  children,
  href,
  onClick,
  type = "button",
  size = "md",
  variant = "solid",
  disabled = false,
  className = "",
}: LoopsiiButtonProps) {
  const heightClass =
    size === "sm" ? "h-9" : size === "lg" ? "h-12" : "h-10.5";
  const circleClass =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
        ? "h-12 w-12"
        : "h-10.5 w-10.5";
  const textPadding =
    size === "sm"
      ? "px-4 text-xs"
      : size === "lg"
        ? "px-6 text-sm md:text-base"
        : "px-5 text-sm";
  const iconSize = size === "sm" ? 14 : size === "lg" ? 18 : 16;

  const isSolid = variant === "solid";

  const inner = (
    <span
      className={`group inline-flex items-center whitespace-nowrap font-semibold tracking-[-0.02em] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0"
      } ${className}`}
    >
      <span
        className={`relative overflow-hidden flex items-center justify-center rounded-full -mr-1.5 -rotate-12 group-hover:rotate-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${circleClass} ${
          isSolid
            ? "bg-black text-white"
            : "border border-black/25 bg-white text-black group-hover:bg-black group-hover:text-white group-hover:border-black"
        }`}
      >
        <ArrowUpRight
          size={iconSize}
          strokeWidth={2.2}
          className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[150%] group-hover:-translate-y-[150%]"
        />
        <ArrowUpRight
          size={iconSize}
          strokeWidth={2.2}
          aria-hidden="true"
          className="absolute -translate-x-[150%] translate-y-[150%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0"
        />
      </span>
      <span
        className={`inline-flex items-center justify-center rounded-full transition-colors duration-200 ${heightClass} ${textPadding} ${
          isSolid
            ? "bg-black text-white group-hover:bg-[#1a1a1a]"
            : "border border-black/25 bg-white text-black group-hover:bg-black group-hover:text-white group-hover:border-black"
        }`}
      >
        {children}
      </span>
    </span>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className="inline-flex">
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex bg-transparent border-0 p-0 cursor-pointer"
    >
      {inner}
    </button>
  );
}
