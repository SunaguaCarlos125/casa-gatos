"use client";

import React from "react";
import {
  MEMBERS,
  PeriodKey,
  ThemeMode,
  getMemberPalette,
} from "@/lib/constants";
import { ChoresPayload } from "@/lib/chores-service";
import { CatAvatar } from "./CatIcons";
import { PeriodTabs } from "./PeriodTabs";
import { TallyMarks } from "./TallyMarks";

interface SummarySectionProps {
  theme: ThemeMode;
  chores: ChoresPayload;
  period: PeriodKey;
  loadingPeriod: boolean;
  onChangePeriod: (p: PeriodKey) => void;
}

export function SummarySection({
  theme,
  chores,
  period,
  loadingPeriod,
  onChangePeriod,
}: SummarySectionProps) {
  const memberTotals = MEMBERS.map((member) => {
    const total = chores.chores.reduce(
      (acc, chore) => acc + (chores.counts[member.id]?.[chore.id] ?? 0),
      0
    );
    return { member, total };
  });

  const grandTotal = memberTotals.reduce((acc, item) => acc + item.total, 0);
  const maxMemberTotal = Math.max(1, ...memberTotals.map((m) => m.total));

  return (
    <section aria-label="Resumen familiar de tareas">
      <PeriodTabs
        period={period}
        periodLabel={chores.periodLabel}
        onChange={onChangePeriod}
        loading={loadingPeriod}
      />

      {/* Comparativa general por persona */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-2xs">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            ¿Quién hizo qué?
          </h2>
          <span className="text-xs font-medium text-[var(--ink-muted)]">
            Total: {grandTotal}
          </span>
        </div>

        <div className="mt-4 space-y-3.5">
          {memberTotals.map(({ member, total }) => {
            const palette = getMemberPalette(member, theme);
            const pct =
              grandTotal === 0 ? 0 : Math.round((total / maxMemberTotal) * 100);
            const sharePct =
              grandTotal === 0 ? 0 : Math.round((total / grandTotal) * 100);

            return (
              <div key={member.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CatAvatar
                      variant={member.catVariant}
                      color={palette.color}
                      size={30}
                    />
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {member.name}
                    </span>
                  </div>
                  <div className="text-right text-sm font-semibold tabular-nums text-[var(--ink)]">
                    {total}{" "}
                    <span className="text-xs font-normal text-[var(--ink-muted)]">
                      ({sharePct}%)
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-soft)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: palette.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desglose por tarea */}
      <div className="mt-4 space-y-3">
        <h3 className="px-1 text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
          Desglose por tarea
        </h3>

        {chores.chores.map((chore) => {
          const choreTotal = MEMBERS.reduce(
            (sum, m) => sum + (chores.counts[m.id]?.[chore.id] ?? 0),
            0
          );
          return (
            <div
              key={chore.id}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--ink)]">
                  {chore.label}
                </h4>
                <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                  {choreTotal}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {MEMBERS.map((member) => {
                  const palette = getMemberPalette(member, theme);
                  const count = chores.counts[member.id]?.[chore.id] ?? 0;
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-20 items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: palette.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[var(--ink)]">
                          {member.name}
                        </span>
                      </div>
                      <TallyMarks
                        count={count}
                        color={palette.color}
                        compact
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
