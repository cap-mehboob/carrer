"use client";

import { motion } from "framer-motion";

export function CircularScore({
  value,
  label,
  sublabel,
}: {
  value: number;
  label: string;
  sublabel?: string;
}) {
  const v = Math.min(100, Math.max(0, value));
  const circumference = 2 * Math.PI * 44;
  const offset = circumference - (v / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-28 w-28">
        <svg className="-rotate-90" viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="44" className="fill-none stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="10" />
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            className="fill-none stroke-zinc-900 dark:stroke-zinc-50"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{v}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{label}</p>
        {sublabel ? <p className="text-xs text-zinc-500 dark:text-zinc-400">{sublabel}</p> : null}
      </div>
    </div>
  );
}
