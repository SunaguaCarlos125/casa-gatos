"use client";

import React, { useState } from "react";
import {
  CHORES,
  ChoreType,
  MEMBERS,
  MEMBER_MAP,
  MemberId,
  PeriodKey,
} from "@/lib/constants";
import { ChoresPayload } from "@/lib/chores-service";
import { CatAvatar, PawPrintIcon } from "./CatIcons";
import { PeriodTabs } from "./PeriodTabs";
import { TallyMarks } from "./TallyMarks";

export interface LastActionInfo {
  choreType: ChoreType;
  memberId: MemberId;
  logId?: number;
}

interface TasksSectionProps {
  activeMemberId: MemberId;
  chores: ChoresPayload;
  period: PeriodKey;
  loadingPeriod: boolean;
  onChangePeriod: (p: PeriodKey) => void;
  onIncrement: (choreType: ChoreType) => Promise<void>;
  onUndo: (choreType: ChoreType, logId?: number) => Promise<void>;
  lastAction: LastActionInfo | null;
  errorMessage: string | null;
  onDismissError: () => void;
}

export function TasksSection({
  activeMemberId,
  chores,
  period,
  loadingPeriod,
  onChangePeriod,
  onIncrement,
  onUndo,
  lastAction,
  errorMessage,
  onDismissError,
}: TasksSectionProps) {
  const activeMember = MEMBER_MAP[activeMemberId];
  const otherMembers = MEMBERS.filter((m) => m.id !== activeMemberId);

  // Controla la animación CSS de huellitas por tarjeta al tocar +1
  const [pawBursts, setPawBursts] = useState<Record<string, number>>({});
  const [undoingKey, setUndoingKey] = useState<string | null>(null);

  function triggerAdd(choreType: ChoreType) {
    setPawBursts((prev) => ({
      ...prev,
      [choreType]: (prev[choreType] ?? 0) + 1,
    }));
    void onIncrement(choreType);
  }

  async function triggerUndo(choreType: ChoreType, logId?: number) {
    if (undoingKey) return;
    setUndoingKey(choreType);
    try {
      await onUndo(choreType, logId);
    } finally {
      setUndoingKey(null);
    }
  }

  const lastChoreLabel = lastAction
    ? CHORES.find((c) => c.id === lastAction.choreType)?.shortLabel
    : null;

  return (
    <section aria-label="Tareas de la casa">
      <PeriodTabs
        period={period}
        periodLabel={chores.periodLabel}
        onChange={onChangePeriod}
        loading={loadingPeriod}
      />

      {errorMessage && (
        <div
          role="alert"
          className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-[#E7C2B7] bg-[#FDF1ED] px-3.5 py-2.5 text-sm text-[#9A3B26]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="min-h-9 shrink-0 rounded-lg px-2 text-xs font-semibold underline"
          >
            Cerrar
          </button>
        </div>
      )}

      {lastAction && lastAction.memberId === activeMemberId && lastChoreLabel && (
        <div
          className="mb-3 flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-xs"
          style={{
            backgroundColor: activeMember.softBg,
            borderColor: activeMember.border,
            color: activeMember.text,
          }}
        >
          <span>
            Sumaste <strong>+1</strong> en {lastChoreLabel}
          </span>
          <button
            type="button"
            onClick={() => triggerUndo(lastAction.choreType, lastAction.logId)}
            disabled={undoingKey !== null}
            className="min-h-10 shrink-0 rounded-xl bg-white px-3 text-xs font-semibold text-[#2D2622] shadow-2xs active:scale-95 disabled:opacity-50"
          >
            Deshacer
          </button>
        </div>
      )}

      <div className="space-y-3">
        {CHORES.map((chore) => {
          const myCount = chores.counts[activeMemberId]?.[chore.id] ?? 0;
          const burstKey = pawBursts[chore.id] ?? 0;

          return (
            <article
              key={chore.id}
              className="rounded-3xl border border-[#E6DDD1] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold leading-snug text-[#2D2622]">
                    {chore.label}
                  </h2>

                  <div className="mt-2.5">
                    <TallyMarks count={myCount} color={activeMember.color} />
                  </div>
                </div>

                <div className="relative flex shrink-0 flex-col items-end gap-1.5">
                  {/* Animación de huellitas al tocar +1 */}
                  {burstKey > 0 && (
                    <span
                      key={burstKey}
                      className="animate-paw pointer-events-none absolute -top-5 right-3"
                      aria-hidden="true"
                    >
                      <PawPrintIcon size={20} color={activeMember.color} />
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => triggerAdd(chore.id)}
                    style={{ backgroundColor: activeMember.color }}
                    className="flex min-h-12 min-w-16 items-center justify-center rounded-2xl px-4 text-base font-bold text-white shadow-2xs transition-transform active:scale-95"
                    aria-label={`Sumar 1 a ${chore.label} para ${activeMember.name}`}
                  >
                    +1
                  </button>

                  {myCount > 0 && (
                    <button
                      type="button"
                      onClick={() => triggerUndo(chore.id)}
                      disabled={undoingKey !== null}
                      className="min-h-9 rounded-xl px-2 text-xs font-medium text-[#7A6F67] hover:bg-[#FAF7F2] hover:text-[#2D2622] disabled:opacity-40"
                      aria-label={`Deshacer último registro de ${chore.label}`}
                    >
                      Deshacer
                    </button>
                  )}
                </div>
              </div>

              {/* Contadores de las otras dos personas */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F2ECE3] pt-2.5">
                {otherMembers.map((member) => {
                  const count = chores.counts[member.id]?.[chore.id] ?? 0;
                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-1.5 text-xs text-[#6E635B]"
                    >
                      <CatAvatar
                        variant={member.catVariant}
                        color={member.color}
                        size={20}
                      />
                      <span className="font-medium">{member.name}:</span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: count > 0 ? member.color : "#9A8D82" }}
                      >
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
