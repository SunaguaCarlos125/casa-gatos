"use client";

import React, { useMemo, useState } from "react";
import {
  MEMBER_MAP,
  MemberId,
  ThemeMode,
  getMemberPalette,
} from "@/lib/constants";
import type { FamilyEventDTO } from "@/lib/events-service";
import { formatEventDateEs } from "@/lib/dates";
import { SelinaSittingIllustration } from "./CatIcons";

interface EventsSectionProps {
  activeMemberId: MemberId;
  theme: ThemeMode;
  todayISO: string; // YYYY-MM-DD (America/La_Paz)
  events: FamilyEventDTO[];
  onAdd: (
    title: string,
    eventDate: string,
    eventTime: string
  ) => Promise<boolean>;
  onEdit: (
    id: number,
    title: string,
    eventDate: string,
    eventTime: string
  ) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
  errorMessage: string | null;
  onDismissError: () => void;
}

const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const WEEKDAYS_SHORT = ["L", "M", "X", "J", "V", "S", "D"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildMonthGrid(year: number, monthIndex: number): (string | null)[] {
  // monthIndex: 0..11
  const firstDayUtc = new Date(Date.UTC(year, monthIndex, 1));
  const jsDay = firstDayUtc.getUTCDay(); // 0=Dom, 1=Lun, ...
  const mondayOffset = (jsDay + 6) % 7; // 0=Lun .. 6=Dom
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < mondayOffset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${pad2(monthIndex + 1)}-${pad2(d)}`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function EventsSection({
  activeMemberId,
  theme,
  todayISO,
  events,
  onAdd,
  onEdit,
  onDelete,
  errorMessage,
  onDismissError,
}: EventsSectionProps) {
  const activeMember = MEMBER_MAP[activeMemberId];
  const activePalette = getMemberPalette(activeMember, theme);

  const [todayYear, todayMonth] = todayISO.split("-").map(Number);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonthIndex, setViewMonthIndex] = useState(todayMonth - 1);
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);

  // Formulario agregar / editar
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(todayISO);
  const [eventTime, setEventTime] = useState("10:00");
  const [saving, setSaving] = useState(false);

  // Confirmación de borrado
  const [confirmDelete, setConfirmDelete] = useState<FamilyEventDTO | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, FamilyEventDTO[]>();
    for (const ev of events) {
      const list = map.get(ev.eventDate);
      if (list) list.push(ev);
      else map.set(ev.eventDate, [ev]);
    }
    return map;
  }, [events]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonthIndex),
    [viewYear, viewMonthIndex]
  );

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];

  const upcomingEvents = useMemo(
    () => events.filter((ev) => ev.eventDate >= todayISO),
    [events, todayISO]
  );

  const isViewingCurrentMonth =
    viewYear === todayYear && viewMonthIndex === todayMonth - 1;

  function goPrevMonth() {
    if (viewMonthIndex === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIndex(11);
    } else {
      setViewMonthIndex((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonthIndex === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIndex(0);
    } else {
      setViewMonthIndex((m) => m + 1);
    }
  }

  function goToday() {
    setViewYear(todayYear);
    setViewMonthIndex(todayMonth - 1);
    setSelectedDate(todayISO);
  }

  function openAddForm(prefillDate?: string) {
    setEditingId(null);
    setTitle("");
    setEventDate(prefillDate ?? selectedDate ?? todayISO);
    setEventTime("10:00");
    setFormOpen(true);
  }

  function openEditForm(ev: FamilyEventDTO) {
    setEditingId(ev.id);
    setTitle(ev.title);
    setEventDate(ev.eventDate);
    setEventTime(ev.eventTime);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !eventDate || !eventTime || saving) return;
    setSaving(true);
    try {
      const ok =
        editingId !== null
          ? await onEdit(editingId, title.trim(), eventDate, eventTime)
          : await onAdd(title.trim(), eventDate, eventTime);

      if (ok) {
        setSelectedDate(eventDate);
        const [y, m] = eventDate.split("-").map(Number);
        if (y && m) {
          setViewYear(y);
          setViewMonthIndex(m - 1);
        }
        setFormOpen(false);
        setEditingId(null);
        setTitle("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDelete || deleting) return;
    setDeleting(true);
    try {
      const ok = await onDelete(confirmDelete.id);
      if (ok) {
        setConfirmDelete(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section aria-label="Eventos familiares">
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <h2 className="text-base font-semibold text-[var(--ink)]">
          Eventos de la casa
        </h2>
        <button
          type="button"
          onClick={() => openAddForm(selectedDate)}
          style={{ backgroundColor: activePalette.color }}
          className="min-h-11 rounded-2xl px-3.5 text-xs font-semibold text-white active:scale-95"
        >
          + Nuevo evento
        </button>
      </div>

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

      {/* Formulario agregar / editar evento */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-2xs"
        >
          <p className="mb-2.5 text-xs font-semibold text-[var(--ink-muted)]">
            {editingId !== null ? "Editar evento" : "Nuevo evento familiar"}
          </p>
          <div className="space-y-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Veterinario de Selina, cumpleaños..."
              maxLength={120}
              aria-label="Nombre del evento"
              className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
              autoFocus
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="event-date-input"
                  className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)]"
                >
                  Fecha
                </label>
                <input
                  id="event-date-input"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-2.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                />
              </div>
              <div>
                <label
                  htmlFor="event-time-input"
                  className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)]"
                >
                  Hora
                </label>
                <input
                  id="event-time-input"
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  required
                  className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-2.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                disabled={saving}
                className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || !title.trim() || !eventDate || !eventTime}
                style={{ backgroundColor: activePalette.color }}
                className="min-h-12 rounded-2xl px-5 text-sm font-semibold text-white disabled:opacity-45"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Calendario mensual propio (lunes a domingo) */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 shadow-2xs">
        <div className="mb-2.5 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={goPrevMonth}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] text-base font-semibold text-[var(--ink)] active:scale-95"
            aria-label="Mes anterior"
          >
            ‹
          </button>

          <div className="flex items-center gap-2 text-center">
            <span className="text-sm font-semibold text-[var(--ink)]">
              {MONTHS_ES[viewMonthIndex]} {viewYear}
            </span>
            {!isViewingCurrentMonth && (
              <button
                type="button"
                onClick={goToday}
                className="rounded-full border border-[var(--border-warm)] bg-[var(--bg-cream)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-muted)]"
              >
                Hoy
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={goNextMonth}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] text-base font-semibold text-[var(--ink)] active:scale-95"
            aria-label="Mes siguiente"
          >
            ›
          </button>
        </div>

        {/* Encabezado L M X J V S D */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--ink-subtle)]">
          {WEEKDAYS_SHORT.map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        {/* Días del mes */}
        <div className="mt-1 grid grid-cols-7 gap-1" role="grid">
          {monthCells.map((dateStr, idx) => {
            if (!dateStr) {
              return <div key={`empty-${idx}`} className="h-10" />;
            }

            const dayNumber = Number(dateStr.slice(8, 10));
            const isToday = dateStr === todayISO;
            const isSelected = dateStr === selectedDate;
            const hasEvents = eventsByDate.has(dateStr);

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(dateStr)}
                style={
                  isSelected
                    ? {
                        backgroundColor: activePalette.color,
                        color: "#FFFFFF",
                      }
                    : isToday
                      ? {
                          backgroundColor: activePalette.softBg,
                          borderColor: activePalette.border,
                          color: activePalette.text,
                        }
                      : undefined
                }
                className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-xs font-medium transition-colors ${
                  isSelected
                    ? "font-semibold"
                    : isToday
                      ? "border font-semibold"
                      : "text-[var(--ink)] hover:bg-[var(--surface-soft)]"
                }`}
                aria-label={`${formatEventDateEs(dateStr)}${
                  hasEvents ? ", tiene eventos" : ""
                }`}
                aria-pressed={isSelected}
              >
                <span className="tabular-nums leading-none">{dayNumber}</span>
                {hasEvents && (
                  <span
                    className="mt-1 h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected
                        ? "#FFFFFF"
                        : activePalette.color,
                    }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Eventos del día seleccionado */}
        <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {formatEventDateEs(selectedDate, todayYear)}
              {selectedDate === todayISO ? " (Hoy)" : ""}
            </span>
            <button
              type="button"
              onClick={() => openAddForm(selectedDate)}
              className="text-xs font-semibold underline decoration-dotted"
              style={{ color: activePalette.text }}
            >
              + Agregar este día
            </button>
          </div>

          {selectedDayEvents.length === 0 ? (
            <p className="text-xs text-[var(--ink-subtle)]">
              Sin eventos este día.
            </p>
          ) : (
            <ul className="space-y-2">
              {selectedDayEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-cream)] px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="shrink-0 text-xs font-bold tabular-nums"
                        style={{ color: activePalette.color }}
                      >
                        {ev.eventTime}
                      </span>
                      <span className="break-words text-sm font-semibold text-[var(--ink)]">
                        {ev.title}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(ev)}
                      className="min-h-10 rounded-xl px-2 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface)]"
                      aria-label={`Editar evento ${ev.title}`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(ev)}
                      className="min-h-10 rounded-xl px-2 text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                      aria-label={`Borrar evento ${ev.title}`}
                    >
                      Borrar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Lista de próximos eventos */}
      <div className="mt-5">
        <h3 className="mb-2.5 px-1 text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
          Próximos eventos
        </h3>

        {upcomingEvents.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-[var(--border-input)] bg-[var(--surface)]/80 px-5 py-7 text-center">
            <SelinaSittingIllustration />
            <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
              No hay eventos agendados
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Selina está atenta mirando el calendario. Toca «+ Nuevo evento»
              para agendar algo en familia.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5" aria-label="Próximos eventos">
            {upcomingEvents.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-2 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      style={{
                        backgroundColor: activePalette.softBg,
                        color: activePalette.text,
                        borderColor: activePalette.border,
                      }}
                      className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums"
                    >
                      {formatEventDateEs(ev.eventDate, todayYear)} ·{" "}
                      {ev.eventTime}
                    </span>
                  </div>
                  <p className="mt-1.5 break-words text-[15px] font-semibold text-[var(--ink)]">
                    {ev.title}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditForm(ev)}
                    className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-soft)]"
                    aria-label={`Editar evento ${ev.title}`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(ev)}
                    className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                    aria-label={`Borrar evento ${ev.title}`}
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Confirmación para borrar evento */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirmar borrar evento"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm">
            <h3 className="text-base font-semibold text-[var(--ink)]">
              ¿Borrar este evento?
            </h3>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Se eliminará{" "}
              <strong className="text-[var(--ink)]">
                «{confirmDelete.title}»
              </strong>{" "}
              ({formatEventDateEs(confirmDelete.eventDate, todayYear)} a las{" "}
              {confirmDelete.eventTime}).
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="min-h-12 rounded-2xl bg-[#9A3B26] px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleting ? "Borrando..." : "Sí, borrar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
