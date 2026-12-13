"use client";

import React from "react";
import { PERIOD_LABELS, PeriodKey } from "@/lib/constants";

interface PeriodTabsProps {
  period: PeriodKey;
  periodLabel: string;
  onChange: (next: PeriodKey) => void;
  loading?: boolean;
}

const PERIODS: PeriodKey[] = ["week", "month", "all"];

export function PeriodTabs({
  period,
  periodLabel,
  onChange,
  loading = false,
}: PeriodTabsProps) {
  return (
    <div className="mb-4">
      <div
        role="tablist"
        aria-label="Período de tiempo"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-[#E6DDD1] bg-[#F4EFE7] p-1"
      >
        {PERIODS.map((p) => {
          const active = period === p;
          return (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(p)}
              className={`min-h-12 rounded-xl px-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-white text-[#2D2622] shadow-2xs"
                  : "text-[#6E635B] hover:text-[#2D2622]"
              }`}
            >
              {PERIOD_LABELS[p]}
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-xs text-[#7A6F67]">
        <span>{periodLabel}</span>
        {loading && <span>Actualizando...</span>}
      </div>
    </div>
  );
}
