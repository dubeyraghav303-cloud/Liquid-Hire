"use client";

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="flex h-[calc(100vh-80px)] w-full items-center justify-center bg-[#FFFBED]">
      <motion.div
        className="flex flex-col items-center gap-6 border-8 border-black bg-white p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <motion.div
          className="h-14 w-14 border-8 border-black border-t-[#FF3366]"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
        <p className="text-base font-black uppercase tracking-widest text-black bg-[#EAFF00] border-4 border-black px-4 py-1">
          LOADING...
        </p>
      </motion.div>
    </div>
  );
}
