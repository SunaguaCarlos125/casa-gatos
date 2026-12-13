"use client";

import React from "react";
import { CHORES, MEMBERS, PeriodKey } from "@/lib/constants";
import { ChoresPayload } from "@/lib/chores-service";
import { CatAvatar } from "./CatIcons";
import { PeriodTabs } from "./PeriodTabs";
import { TallyMarks } from "./TallyMarks";

interface SummarySectionProps {
  chores: ChoresPayload;
  period: PeriodKey;
  loadingPeriod: boolean;
  onChangePeriod: (p: PeriodKey) => void;
}

export function SummarySection({
  chores,
  period,
  loadingPeriod,
  onChangePeriod,
}: SummarySectionProps) {
  const memberTotals = MEMBERS.map((member) => {
    const total = CHORES.reduce(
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
      <div className="rounded-3xl border border-[#E6DDD1] bg-white p-4 shadow-2xs">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-[#2D2622]">
            ¿Quién hizo qué?
          </h2>
          <span className="text-xs font-medium text-[#6E635B]">
            Total: {grandTotal}
          </span>
        </div>

        <div className="mt-4 space-y-3.5">
          {memberTotals.map(({ member, total }) => {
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
                      color={member.color}
                      size={30}
                    />
                    <span className="text-sm font-semibold text-[#2D2622]">
                      {member.name}
                    </span>
                  </div>
                  <div className="text-right text-sm font-semibold tabular-nums text-[#2D2622]">
                    {total}{" "}
                    <span className="text-xs font-normal text-[#7A6F67]">
                      ({sharePct}%)
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4EFE7]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: member.color,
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
        <h3 className="px-1 text-xs font-semibold tracking-wide text-[#6E635B] uppercase">
          Desglose por tarea
        </h3>

        {CHORES.map((chore) => {
          const choreTotal = MEMBERS.reduce(
            (sum, m) => sum + (chores.counts[m.id]?.[chore.id] ?? 0),
            0
          );
          return (
            <div
              key={chore.id}
              className="rounded-3xl border border-[#E6DDD1] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#2D2622]">
                  {chore.label}
                </h4>
                <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#6E635B]">
                  {choreTotal}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {MEMBERS.map((member) => {
                  const count = chores.counts[member.id]?.[chore.id] ?? 0;
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex min-w-20 items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: member.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#4A413B]">
                          {member.name}
                        </span>
                      </div>
                      <TallyMarks
                        count={count}
                        color={member.color}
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
