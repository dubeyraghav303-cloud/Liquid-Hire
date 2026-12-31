"use client";

import { motion } from "framer-motion";

type BauhausLoaderProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function BauhausLoader({
  label,
  size = "md",
  className = "",
}: BauhausLoaderProps) {
  const dim =
    size === "sm"
      ? "h-3.5 w-3.5"
      : size === "lg"
        ? "h-6 w-6"
        : "h-4.5 w-4.5";

  const gap = size === "sm" ? "gap-1.5" : size === "lg" ? "gap-2.5" : "gap-2";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <div className={`flex items-center ${gap}`}>
        {/* Circle - acid lime */}
        <motion.span
          className={`${dim} rounded-full bg-[#c4f041] border border-black/15`}
          animate={{
            y: [0, -7, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            ease: [0.34, 1.56, 0.64, 1],
            delay: 0,
          }}
        />
        {/* Rounded square - coral */}
        <motion.span
          className={`${dim} rounded-[5px] bg-[#fa8e66] border border-black/15`}
          animate={{
            y: [0, -7, 0],
            rotate: [0, 12, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            ease: [0.34, 1.56, 0.64, 1],
            delay: 0.14,
          }}
        />
        {/* Diamond - sky */}
        <motion.span
          className={`${dim} rounded-[4px] bg-[#bce6fa] border border-black/15`}
          animate={{
            y: [0, -7, 0],
            rotate: [45, 90, 45],
            scale: [0.92, 1.08, 0.92],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            ease: [0.34, 1.56, 0.64, 1],
            delay: 0.28,
          }}
        />
        {/* Arch - sage */}
        <motion.span
          className={`${dim} rounded-t-full rounded-b-[3px] bg-[#aac2aa] border border-black/15`}
          animate={{
            y: [0, -7, 0],
            scaleY: [1, 1.18, 1],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            ease: [0.34, 1.56, 0.64, 1],
            delay: 0.42,
          }}
        />
      </div>
      {label ? (
        <span className="text-xs font-medium tracking-[-0.01em] text-[#6b6b6b]">
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
