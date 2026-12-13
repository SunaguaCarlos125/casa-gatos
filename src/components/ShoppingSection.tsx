"use client";

import React, { useState } from "react";
import {
  MEMBERS,
  MEMBER_MAP,
  MemberId,
  ThemeMode,
  formatPriceBs,
  getMemberPalette,
} from "@/lib/constants";
import type { ShoppingItemDTO } from "@/lib/shopping-service";
import { formatShortDateTimeLaPaz } from "@/lib/dates";
import { CatAvatar, SleepingCatIllustration } from "./CatIcons";

interface ShoppingSectionProps {
  activeMemberId: MemberId;
  theme: ThemeMode;
  items: ShoppingItemDTO[];
  onAdd: (
    name: string,
    quantity: string,
    suggestedPrice: string
  ) => Promise<boolean>;
  onMarkBought: (item: ShoppingItemDTO, paidPrice: string) => Promise<boolean>;
  onUnmarkBought: (item: ShoppingItemDTO) => Promise<void>;
  onEdit: (
    id: number,
    name: string,
    quantity: string,
    suggestedPrice: string
  ) => Promise<boolean>;
  onEditPaidPrice: (id: number, paidPrice: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<void>;
  onClearBought: () => Promise<void>;
  errorMessage: string | null;
  onDismissError: () => void;
}

export function ShoppingSection({
  activeMemberId,
  theme,
  items,
  onAdd,
  onMarkBought,
  onUnmarkBought,
  onEdit,
  onEditPaidPrice,
  onDelete,
  onClearBought,
  errorMessage,
  onDismissError,
}: ShoppingSectionProps) {
  const activeMember = MEMBER_MAP[activeMemberId];
  const activePalette = getMemberPalette(activeMember, theme);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [suggestedPrice, setSuggestedPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edición de producto pendiente
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [editSuggestedPrice, setEditSuggestedPrice] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Modal / panel para pedir "total pagado" al marcar como comprado
  const [buyingItem, setBuyingItem] = useState<ShoppingItemDTO | null>(null);
  const [paidInput, setPaidInput] = useState("");
  const [savingBuy, setSavingBuy] = useState(false);

  // Edición posterior del "total pagado" en comprados
  const [editingPaidId, setEditingPaidId] = useState<number | null>(null);
  const [editPaidValue, setEditPaidValue] = useState("");
  const [savingPaidEdit, setSavingPaidEdit] = useState(false);

  // Confirmación para limpiar comprados
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const pendingItems = items.filter((i) => !i.isBought);
  const boughtItems = items.filter((i) => i.isBought);

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onAdd(
        name.trim(),
        quantity.trim(),
        suggestedPrice.trim()
      );
      if (ok) {
        setName("");
        setQuantity("");
        setSuggestedPrice("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(item: ShoppingItemDTO) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditQuantity(item.quantity ?? "");
    setEditSuggestedPrice(item.suggestedPrice ?? "");
  }

  async function handleSaveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    if (!editName.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      const ok = await onEdit(
        id,
        editName.trim(),
        editQuantity.trim(),
        editSuggestedPrice.trim()
      );
      if (ok) {
        setEditingId(null);
      }
    } finally {
      setSavingEdit(false);
    }
  }

  function openBuyModal(item: ShoppingItemDTO) {
    setBuyingItem(item);
    setPaidInput(item.suggestedPrice ?? "");
  }

  async function handleConfirmBuy(e: React.FormEvent) {
    e.preventDefault();
    if (!buyingItem || savingBuy) return;
    setSavingBuy(true);
    try {
      const ok = await onMarkBought(buyingItem, paidInput.trim());
      if (ok) {
        setBuyingItem(null);
        setPaidInput("");
      }
    } finally {
      setSavingBuy(false);
    }
  }

  function startEditPaid(item: ShoppingItemDTO) {
    setEditingPaidId(item.id);
    setEditPaidValue(item.paidPrice ?? "");
  }

  async function handleSavePaidEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    if (savingPaidEdit) return;
    setSavingPaidEdit(true);
    try {
      const ok = await onEditPaidPrice(id, editPaidValue.trim());
      if (ok) {
        setEditingPaidId(null);
      }
    } finally {
      setSavingPaidEdit(false);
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
        <h2 className="text-base font-semibold text-[var(--ink)]">
          Cosas que faltan en casa
        </h2>
        <span className="text-xs text-[var(--ink-muted)]">
          {pendingItems.length}{" "}
          {pendingItems.length === 1 ? "pendiente" : "pendientes"}
        </span>
      </div>

      {/* Contador de compras por cada gato (solo número) */}
      <div
        aria-label="Contador de compras por integrante"
        className="mb-3 grid grid-cols-3 gap-2"
      >
        {MEMBERS.map((member) => {
          const palette = getMemberPalette(member, theme);
          const boughtCount = boughtItems.filter(
            (i) => i.boughtBy === member.id
          ).length;

          return (
            <div
              key={member.id}
              style={{
                backgroundColor: palette.softBg,
                borderColor: palette.border,
              }}
              className="flex flex-col items-center rounded-2xl border px-2 py-2 text-center"
            >
              <div className="flex items-center gap-1">
                <CatAvatar
                  variant={member.catVariant}
                  color={palette.color}
                  size={20}
                />
                <span
                  className="text-xs font-semibold"
                  style={{ color: palette.text }}
                >
                  {member.name}
                </span>
              </div>
              <span
                className="mt-0.5 text-lg font-bold tabular-nums leading-tight"
                style={{ color: palette.color }}
              >
                {boughtCount}
              </span>
              <span className="text-[10px] text-[var(--ink-muted)]">
                {boughtCount === 1 ? "compra" : "compras"}
              </span>
            </div>
          );
        })}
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

      {/* Formulario para agregar producto */}
      <form
        onSubmit={handleAddSubmit}
        className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 shadow-2xs"
      >
        <div className="space-y-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="¿Qué falta? Ej. Leche, pan, jabón..."
            maxLength={120}
            aria-label="Nombre del producto"
            className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Cantidad (opc.)"
              maxLength={60}
              aria-label="Cantidad opcional"
              className="min-h-12 min-w-0 rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
            />
            <input
              type="text"
              inputMode="decimal"
              value={suggestedPrice}
              onChange={(e) => setSuggestedPrice(e.target.value)}
              placeholder="Precio sug. Bs"
              maxLength={12}
              aria-label="Precio sugerido en bolivianos (opcional)"
              className="min-h-12 min-w-0 rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            style={{ backgroundColor: activePalette.color }}
            className="min-h-12 w-full rounded-2xl px-5 text-sm font-semibold text-white transition-opacity active:scale-[0.99] disabled:opacity-45"
          >
            {submitting ? "Agregando..." : "Agregar"}
          </button>
        </div>
      </form>

      {/* Pendientes */}
      <div className="mt-4">
        {pendingItems.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-[var(--border-input)] bg-[var(--surface)]/80 px-5 py-8 text-center">
            <SleepingCatIllustration />
            <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
              No falta nada por comprar
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              La gata descansa tranquila. Agrega algo arriba si hace falta en
              casa.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5" aria-label="Productos pendientes">
            {pendingItems.map((item) => {
              const adder = MEMBER_MAP[item.addedBy];
              const adderPalette = getMemberPalette(adder, theme);
              const isEditing = editingId === item.id;
              const suggestedLabel = formatPriceBs(item.suggestedPrice);

              return (
                <li
                  key={item.id}
                  className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 shadow-2xs"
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
                        className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3.5 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                        autoFocus
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editQuantity}
                          onChange={(e) => setEditQuantity(e.target.value)}
                          placeholder="Cantidad (opc.)"
                          maxLength={60}
                          aria-label="Editar cantidad"
                          className="min-h-12 min-w-0 rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                        />
                        <input
                          type="text"
                          inputMode="decimal"
                          value={editSuggestedPrice}
                          onChange={(e) =>
                            setEditSuggestedPrice(e.target.value)
                          }
                          placeholder="Precio sug. Bs"
                          maxLength={12}
                          aria-label="Editar precio sugerido en Bs"
                          className="min-h-12 min-w-0 rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-11 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-xs font-medium text-[var(--ink-muted)]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit || !editName.trim()}
                          className="min-h-11 rounded-xl bg-[var(--btn-primary-bg)] px-4 text-xs font-semibold text-[var(--btn-primary-text)] disabled:opacity-45"
                        >
                          {savingEdit ? "Guardando..." : "Guardar"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => openBuyModal(item)}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] text-transparent transition-colors hover:border-[#4F7A65] active:scale-95"
                        aria-label={`Marcar "${item.name}" como comprado`}
                      >
                        <span className="h-5 w-5 rounded-full border-2 border-[var(--ink-subtle)]" />
                      </button>

                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="break-words text-[15px] font-semibold text-[var(--ink)]">
                            {item.name}
                          </span>
                          {item.quantity && (
                            <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-xs font-medium text-[var(--ink-muted)]">
                              {item.quantity}
                            </span>
                          )}
                          {suggestedLabel && (
                            <span className="rounded-full border border-[var(--border-warm)] bg-[var(--bg-cream)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--ink)]">
                              Sug. {suggestedLabel}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: adderPalette.color }}
                            aria-hidden="true"
                          />
                          <span>Anotó {adder.name}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]"
                          aria-label={`Editar "${item.name}"`}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDelete(item.id)}
                          className="min-h-11 rounded-xl px-2.5 text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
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
            <h3 className="text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
              Comprados ({boughtItems.length})
            </h3>
            {!confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-10 rounded-xl px-2.5 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
              >
                Limpiar comprados
              </button>
            )}
          </div>

          {confirmClear && (
            <div
              role="alertdialog"
              aria-label="Confirmar limpieza de comprados"
              className="mb-3 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3.5"
            >
              <p className="text-sm font-medium text-[var(--danger-text)]">
                ¿Borrar{" "}
                {boughtItems.length === 1
                  ? "el producto comprado"
                  : `los ${boughtItems.length} productos comprados`}
                ?
              </p>
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  disabled={clearing}
                  className="min-h-11 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--ink-muted)]"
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
              const paidLabel = formatPriceBs(item.paidPrice);
              const isEditingPaid = editingPaidId === item.id;

              return (
                <li
                  key={item.id}
                  className="rounded-3xl border border-[var(--bought-border)] bg-[var(--bought-bg)] p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => void onUnmarkBought(item)}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--bought-check-border)] bg-[var(--bought-check-bg)] text-[var(--bought-check-text)] active:scale-95"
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

                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="break-words text-sm font-medium text-[var(--ink-subtle)] line-through">
                          {item.name}
                        </span>
                        {item.quantity && (
                          <span className="text-xs text-[var(--ink-subtle)] line-through">
                            ({item.quantity})
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-[var(--ink-subtle)]">
                        {buyer ? `Compró ${buyer.name}` : "Comprado"}
                        {boughtDate ? ` · ${boughtDate}` : ""}
                      </p>

                      {isEditingPaid ? (
                        <form
                          onSubmit={(e) => handleSavePaidEdit(e, item.id)}
                          className="mt-2 flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            inputMode="decimal"
                            value={editPaidValue}
                            onChange={(e) => setEditPaidValue(e.target.value)}
                            placeholder="Total Bs"
                            maxLength={12}
                            aria-label="Editar total pagado en Bs"
                            className="min-h-10 w-28 rounded-xl border border-[var(--border-input)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)] outline-none"
                            autoFocus
                          />
                          <button
                            type="submit"
                            disabled={savingPaidEdit}
                            className="min-h-10 rounded-xl bg-[var(--btn-primary-bg)] px-3 text-xs font-semibold text-[var(--btn-primary-text)] disabled:opacity-50"
                          >
                            {savingPaidEdit ? "..." : "Guardar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPaidId(null)}
                            className="min-h-10 rounded-xl px-2 text-xs text-[var(--ink-muted)]"
                          >
                            Cancelar
                          </button>
                        </form>
                      ) : (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {paidLabel && (
                            <span className="rounded-full border border-[var(--bought-check-border)] bg-[var(--bought-check-bg)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--bought-check-text)]">
                              Pagado {paidLabel}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => startEditPaid(item)}
                            className="min-h-9 rounded-lg px-2 text-xs font-medium text-[var(--ink-muted)] underline decoration-dotted hover:text-[var(--ink)]"
                          >
                            {paidLabel ? "Editar precio" : "+ Total pagado"}
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void onDelete(item.id)}
                      className="min-h-11 shrink-0 rounded-xl px-2.5 text-xs font-medium text-[var(--ink-subtle)] hover:text-[var(--danger-text)]"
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

      {/* Modal para pedir total pagado al marcar como comprado */}
      {buyingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Registrar total pagado"
        >
          <form
            onSubmit={handleConfirmBuy}
            className="w-full max-w-sm rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <h3 className="text-base font-semibold text-[var(--ink)]">
              Marcar como comprado
            </h3>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {buyingItem.name}
              {buyingItem.quantity ? ` (${buyingItem.quantity})` : ""}
            </p>

            <div className="mt-4">
              <label
                htmlFor="paid-price-input"
                className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]"
              >
                Total pagado en Bs (opcional)
              </label>
              <input
                id="paid-price-input"
                type="text"
                inputMode="decimal"
                value={paidInput}
                onChange={(e) => setPaidInput(e.target.value)}
                placeholder={
                  buyingItem.suggestedPrice
                    ? `Ej. ${buyingItem.suggestedPrice}`
                    : "Ej. 15.50"
                }
                maxLength={12}
                className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-3.5 text-base tabular-nums text-[var(--ink)] outline-none focus:border-[#4F7A65] focus:bg-[var(--surface)]"
                autoFocus
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setBuyingItem(null);
                  setPaidInput("");
                }}
                disabled={savingBuy}
                className="min-h-12 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingBuy}
                style={{ backgroundColor: activePalette.color }}
                className="min-h-12 rounded-2xl px-5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingBuy ? "Guardando..." : "Confirmar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
