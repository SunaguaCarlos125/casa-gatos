"use client";

import React, { useState } from "react";
import {
  ChoreType,
  MEMBERS,
  MEMBER_MAP,
  MemberId,
  PeriodKey,
  ThemeMode,
  getMemberPalette,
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
  theme: ThemeMode;
  chores: ChoresPayload;
  period: PeriodKey;
  loadingPeriod: boolean;
  onChangePeriod: (p: PeriodKey) => void;
  onIncrement: (choreType: ChoreType) => Promise<void>;
  onUndo: (choreType: ChoreType, logId?: number) => Promise<void>;
  onAddChore: (label: string) => Promise<boolean>;
  onDeleteChore: (choreId: string) => Promise<boolean>;
  lastAction: LastActionInfo | null;
  errorMessage: string | null;
  onDismissError: () => void;
}

export function TasksSection({
  activeMemberId,
  theme,
  chores,
  period,
  loadingPeriod,
  onChangePeriod,
  onIncrement,
  onUndo,
  onAddChore,
  onDeleteChore,
  lastAction,
  errorMessage,
  onDismissError,
}: TasksSectionProps) {
  const activeMember = MEMBER_MAP[activeMemberId];
  const activePalette = getMemberPalette(activeMember, theme);

  const [pawBursts, setPawBursts] = useState<Record<string, number>>({});
  const [undoingKey, setUndoingKey] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newChoreName, setNewChoreName] = useState("");
  const [savingChore, setSavingChore] = useState(false);

  const [confirmDeleteChore, setConfirmDeleteChore] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deletingChore, setDeletingChore] = useState(false);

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

  async function handleCreateChore(e: React.FormEvent) {
    e.preventDefault();
    if (!newChoreName.trim() || savingChore) return;
    setSavingChore(true);
    try {
      const ok = await onAddChore(newChoreName.trim());
      if (ok) {
        setNewChoreName("");
        setShowAddForm(false);
      }
    } finally {
      setSavingChore(false);
    }
  }

  async function handleConfirmDeleteChore() {
    if (!confirmDeleteChore || deletingChore) return;
    setDeletingChore(true);
    try {
      const ok = await onDeleteChore(confirmDeleteChore.id);
      if (ok) {
        setConfirmDeleteChore(null);
      }
    } finally {
      setDeletingChore(false);
    }
  }

  const lastChoreLabel = lastAction
    ? chores.chores.find((c) => c.id === lastAction.choreType)?.label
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
          className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-text)]"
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
            backgroundColor: activePalette.softBg,
            borderColor: activePalette.border,
            color: activePalette.text,
          }}
        >
          <span className="truncate">
            Sumaste <strong>+1</strong> en {lastChoreLabel}
          </span>
          <button
            type="button"
            onClick={() => triggerUndo(lastAction.choreType, lastAction.logId)}
            disabled={undoingKey !== null}
            className="min-h-10 shrink-0 rounded-xl bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] shadow-2xs active:scale-95 disabled:opacity-50"
          >
            Deshacer
          </button>
        </div>
      )}

      {/* Lista de tareas */}
      <div className="space-y-3">
        {chores.chores.map((chore) => {
          const burstKey = pawBursts[chore.id] ?? 0;

          return (
            <article
              key={chore.id}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="pt-1 text-[15px] font-semibold leading-snug text-[var(--ink)]">
                  {chore.label}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDeleteChore({ id: chore.id, label: chore.label })
                  }
                  className="min-h-10 shrink-0 rounded-xl px-2.5 text-xs font-medium text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-text)]"
                  aria-label={`Quitar tarea ${chore.label}`}
                >
                  Quitar
                </button>
              </div>

              {/* Contadores con palitos y total de los 3 integrantes */}
              <div className="mt-3 space-y-2">
                {MEMBERS.map((member) => {
                  const isMe = member.id === activeMemberId;
                  const palette = getMemberPalette(member, theme);
                  const count = chores.counts[member.id]?.[chore.id] ?? 0;

                  return (
                    <div
                      key={member.id}
                      style={
                        isMe
                          ? {
                              backgroundColor: palette.softBg,
                              borderColor: palette.border,
                            }
                          : undefined
                      }
                      className={`flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 ${
                        isMe
                          ? "border"
                          : "border border-transparent bg-[var(--bg-cream)]/60"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <CatAvatar
                            variant={member.catVariant}
                            color={palette.color}
                            size={22}
                          />
                          <span
                            className="text-xs font-semibold"
                            style={{ color: palette.text }}
                          >
                            {member.name}
                          </span>
                        </div>
                        <div className="mt-1.5 pl-0.5">
                          <TallyMarks
                            count={count}
                            color={palette.color}
                            compact
                          />
                        </div>
                      </div>

                      {isMe && (
                        <div className="relative flex shrink-0 items-center gap-1.5">
                          {burstKey > 0 && (
                            <span
                              key={burstKey}
                              className="animate-paw pointer-events-none absolute -top-5 right-3"
                              aria-hidden="true"
                            >
                              <PawPrintIcon size={20} color={palette.color} />
                            </span>
                          )}

                          {count > 0 && (
                            <button
                              type="button"
                              onClick={() => triggerUndo(chore.id)}
                              disabled={undoingKey !== null}
                              className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink-muted)] active:scale-95 disabled:opacity-40"
                              aria-label={`Deshacer último registro de ${chore.label}`}
                            >
                              Deshacer
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => triggerAdd(chore.id)}
                            style={{ backgroundColor: palette.color }}
                            className="flex min-h-12 min-w-14 items-center justify-center rounded-2xl px-3.5 text-base font-bold text-white shadow-2xs transition-transform active:scale-95"
                            aria-label={`Sumar 1 a ${chore.label} para ${member.name}`}
                          >
                            +1
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {/* Botón / formulario para agregar nueva tarea fija */}
      <div className="mt-4">
        {!showAddForm ? (
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border-input)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] active:scale-[0.99]"
          >
            <span>+ Agregar tarea</span>
          </button>
        ) : (
          <form
            onSubmit={handleCreateChore}
            className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-2xs"
          >
            <label
              htmlFor="new-chore-name"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              Nueva tarea fija (aparecerá para todos)
            </label>
            <input
              id="new-chore-name"
              type="text"
              value={newChoreName}
              onChange={(e) => setNewChoreName(e.target.value)}
              placeholder="Ej. Sacar la basura, dar comida a la gata..."
              maxLength={80}
              className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
              autoFocus
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewChoreName("");
                }}
                disabled={savingChore}
                className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingChore || !newChoreName.trim()}
                style={{ backgroundColor: activePalette.color }}
                className="min-h-12 rounded-2xl px-5 text-sm font-semibold text-white disabled:opacity-45"
              >
                {savingChore ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Aviso de confirmación para quitar tarea */}
      {confirmDeleteChore && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirmar quitar tarea"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm">
            <h3 className="text-base font-semibold text-[var(--ink)]">
              ¿En serio quieres quitar esta tarea?
            </h3>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Se quitará{" "}
              <strong className="text-[var(--ink)]">
                «{confirmDeleteChore.label}»
              </strong>{" "}
              para Carlos, Kevin y Miauma, y dejará de aparecer en Tareas y
              Resumen.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteChore(null)}
                disabled={deletingChore}
                className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteChore()}
                disabled={deletingChore}
                className="min-h-12 rounded-2xl bg-[#9A3B26] px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deletingChore ? "Quitando..." : "Sí, quitar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
