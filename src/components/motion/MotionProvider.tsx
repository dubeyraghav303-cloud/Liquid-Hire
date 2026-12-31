"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import RouteProgressBar from "@/components/motion/RouteProgressBar";

export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <RouteProgressBar />
      {children}
    </MotionConfig>
  );
}
