"use client";

import React, { useState } from "react";
import { MEMBER_MAP, MemberId } from "@/lib/constants";
import { ShoppingItemDTO } from "@/lib/shopping-service";
import { formatShortDateTimeLaPaz } from "@/lib/dates";
import { SleepingCatIllustration } from "./CatIcons";

interface ShoppingSectionProps {
  activeMemberId: MemberId;
  items: ShoppingItemDTO[];
  onAdd: (name: string, quantity: string) => Promise<boolean>;
  onToggleBought: (item: ShoppingItemDTO) => Promise<void>;
  onEdit: (id: number, name: string, quantity: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<void>;
  onClearBought: () => Promise<void>;
  errorMessage: string | null;
  onDismissError: () => void;
}

export function ShoppingSection({
  activeMemberId,
  items,
  onAdd,
  onToggleBought,
  onEdit,
  onDelete,
  onClearBought,
  errorMessage,
  onDismissError,
}: ShoppingSectionProps) {
  const activeMember = MEMBER_MAP[activeMemberId];
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const pendingItems = items.filter((i) => !i.isBought);
  const boughtItems = items.filter((i) => i.isBought);

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onAdd(name.trim(), quantity.trim());
      if (ok) {
        setName("");
        setQuantity("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(item: ShoppingItemDTO) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditQuantity(item.quantity ?? "");
  }

  async function handleSaveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    if (!editName.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      const ok = await onEdit(id, editName.trim(), editQuantity.trim());
      if (ok) {
        setEditingId(null);
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmClear() {
    if (clearing) return;
    setClearing(true);
    try {
      await onClearBought();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  }

  return (
    <section aria-label="Cosas que faltan en casa">
      <div className="mb-3 flex items-baseline justify-between px-1">
        <h2 className="text-base font-semibold text-[#2D2622]">
          Cosas que faltan en casa
        </h2>
        <span className="text-xs text-[#6E635B]">
          {pendingItems.length}{" "}
          {pendingItems.length === 1 ? "pendiente" : "pendientes"}
        </span>
      </div>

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

      {/* Formulario para agregar producto */}
      <form
        onSubmit={handleAddSubmit}
        className="rounded-3xl border border-[#E6DDD1] bg-white p-3.5 shadow-2xs"
      >
        <div className="space-y-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="¿Qué falta? Ej. Leche, pan, jabón..."
            maxLength={120}
            aria-label="Nombre del producto"
            className="min-h-12 w-full rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] px-3.5 text-sm text-[#2D2622] outline-none focus:border-[#C26D4A] focus:bg-white"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Cantidad (opcional)"
              maxLength={60}
              aria-label="Cantidad opcional"
              className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] px-3.5 text-sm text-[#2D2622] outline-none focus:border-[#C26D4A] focus:bg-white"
            />
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              style={{ backgroundColor: activeMember.color }}
              className="min-h-12 shrink-0 rounded-2xl px-5 text-sm font-semibold text-white transition-opacity active:scale-95 disabled:opacity-45"
            >
              {submitting ? "..." : "Agregar"}
            </button>
          </div>
        </div>
      </form>

      {/* Pendientes */}
      <div className="mt-4">
        {pendingItems.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#DFD4C6] bg-white/80 px-5 py-8 text-center">
            <SleepingCatIllustration />
            <p className="mt-2 text-sm font-semibold text-[#2D2622]">
              No falta nada por comprar
            </p>
            <p className="mt-1 text-xs text-[#7A6F67]">
              El gato descansa tranquilo. Agrega algo arriba si hace falta en
              casa.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5" aria-label="Productos pendientes">
            {pendingItems.map((item) => {
              const adder = MEMBER_MAP[item.addedBy];
              const isEditing = editingId === item.id;

              return (
                <li
                  key={item.id}
                  className="rounded-3xl border border-[#E6DDD1] bg-white p-3.5 shadow-2xs"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, item.id)}
                      className="space-y-2.5"
                    >
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={120}
                        aria-label="Editar nombre del producto"
                        className="min-h-12 w-full rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] px-3.5 text-sm text-[#2D2622] outline-none focus:border-[#C26D4A] focus:bg-white"
                        autoFocus
                      />
                      <input
                        type="text"
                        value={editQuantity}
                        onChange={(e) => setEditQuantity(e.target.value)}
                        placeholder="Cantidad (opcional)"
                        maxLength={60}
                        aria-label="Editar cantidad"
                        className="min-h-12 w-full rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] px-3.5 text-sm text-[#2D2622] outline-none focus:border-[#C26D4A] focus:bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-11 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-4 text-xs font-medium text-[#5A4F47]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit || !editName.trim()}
                          className="min-h-11 rounded-xl bg-[#2D2622] px-4 text-xs font-semibold text-white disabled:opacity-45"
                        >
                          {savingEdit ? "Guardando..." : "Guardar"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => void onToggleBought(item)}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] text-transparent transition-colors hover:border-[#4F7A65] active:scale-95"
                        aria-label={`Marcar "${item.name}" como comprado`}
                      >
                        <span className="h-5 w-5 rounded-full border-2 border-[#B3A69B]" />
                      </button>

                      <div className="min-w-0 flex-1 pt-1">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="break-words text-[15px] font-semibold text-[#2D2622]">
                            {item.name}
                          </span>
                          {item.quantity && (
                            <span className="rounded-full bg-[#F4EFE7] px-2 py-0.5 text-xs font-medium text-[#5A4F47]">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#7A6F67]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: adder.color }}
                            aria-hidden="true"
                          />
                          <span>Anotó {adder.name}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[#6E635B] hover:bg-[#FAF7F2] hover:text-[#2D2622]"
                          aria-label={`Editar "${item.name}"`}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDelete(item.id)}
                          className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[#9A3B26] hover:bg-[#FDF1ED]"
                          aria-label={`Borrar "${item.name}"`}
                        >
                          Borrar
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Comprados (abajo, tachados) */}
      {boughtItems.length > 0 && (
        <div className="mt-6">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
            <h3 className="text-xs font-semibold tracking-wide text-[#6E635B] uppercase">
              Comprados ({boughtItems.length})
            </h3>
            {!confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-10 rounded-xl px-2.5 text-xs font-semibold text-[#9A3B26] hover:bg-[#FDF1ED]"
              >
                Limpiar comprados
              </button>
            )}
          </div>

          {confirmClear && (
            <div
              role="alertdialog"
              aria-label="Confirmar limpieza de comprados"
              className="mb-3 rounded-2xl border border-[#E7C2B7] bg-[#FDF1ED] p-3.5"
            >
              <p className="text-sm font-medium text-[#7A2D1D]">
                ¿Borrar {boughtItems.length === 1 ? "el producto comprado" : `los ${boughtItems.length} productos comprados`}?
              </p>
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  disabled={clearing}
                  className="min-h-11 rounded-xl border border-[#DFD4C6] bg-white px-3.5 text-xs font-medium text-[#5A4F47]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmClear()}
                  disabled={clearing}
                  className="min-h-11 rounded-xl bg-[#9A3B26] px-3.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {clearing ? "Limpiando..." : "Sí, limpiar"}
                </button>
              </div>
            </div>
          )}

          <ul className="space-y-2" aria-label="Productos comprados">
            {boughtItems.map((item) => {
              const buyer = item.boughtBy ? MEMBER_MAP[item.boughtBy] : null;
              const boughtDate = item.boughtAt
                ? formatShortDateTimeLaPaz(item.boughtAt)
                : "";

              return (
                <li
                  key={item.id}
                  className="rounded-3xl border border-[#EDE6DC] bg-[#FAF7F2] p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => void onToggleBought(item)}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C3DACA] bg-[#EFF6F2] text-[#355847] active:scale-95"
                      aria-label={`Desmarcar "${item.name}" como comprado`}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4.5 10.5L8.2 14.2L15.5 6.5"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="break-words text-sm font-medium text-[#8C7E74] line-through">
                          {item.name}
                        </span>
                        {item.quantity && (
                          <span className="text-xs text-[#9A8D82] line-through">
                            ({item.quantity})
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#8C7E74]">
                        {buyer ? `Compró ${buyer.name}` : "Comprado"}
                        {boughtDate ? ` · ${boughtDate}` : ""}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void onDelete(item.id)}
                      className="min-h-11 shrink-0 rounded-xl px-2.5 text-xs font-medium text-[#8C7E74] hover:text-[#9A3B26]"
                      aria-label={`Borrar "${item.name}"`}
                    >
                      Borrar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
