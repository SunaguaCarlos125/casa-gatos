import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { ShoppingItemRow, shoppingItems } from "@/db/schema";
import { MemberId, isValidMemberId } from "./constants";

export interface ShoppingItemDTO {
  id: number;
  name: string;
  quantity: string | null;
  suggestedPrice: string | null;
  paidPrice: string | null;
  addedBy: MemberId;
  createdAt: string;
  isBought: boolean;
  boughtBy: MemberId | null;
  boughtAt: string | null;
}

export function parseOptionalPrice(
  raw: unknown
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === null || raw === undefined) {
    return { ok: true, value: null };
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return { ok: true, value: null };
    const normalized = trimmed.replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
      return {
        ok: false,
        error: "Ingresa un precio válido en Bs (hasta 2 decimales).",
      };
    }
    const num = Number(normalized);
    if (!Number.isFinite(num) || num < 0 || num > 999999.99) {
      return {
        ok: false,
        error: "El precio debe estar entre 0 y 999999.99 Bs.",
      };
    }
    return { ok: true, value: num.toFixed(2) };
  }
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0 || raw > 999999.99) {
      return {
        ok: false,
        error: "El precio debe estar entre 0 y 999999.99 Bs.",
      };
    }
    return { ok: true, value: raw.toFixed(2) };
  }
  return { ok: false, error: "Precio inválido." };
}

export function formatPriceBs(price: string | null): string | null {
  if (!price) return null;
  const num = Number(price);
  if (!Number.isFinite(num)) return null;
  return `Bs ${num.toFixed(2)}`;
}

export function serializeShoppingItem(row: ShoppingItemRow): ShoppingItemDTO {
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity ?? null,
    suggestedPrice: row.suggestedPrice ?? null,
    paidPrice: row.paidPrice ?? null,
    addedBy: isValidMemberId(row.addedBy) ? row.addedBy : "carlos",
    createdAt: row.createdAt.toISOString(),
    isBought: row.isBought,
    boughtBy: isValidMemberId(row.boughtBy) ? row.boughtBy : null,
    boughtAt: row.boughtAt ? row.boughtAt.toISOString() : null,
  };
}

export async function getShoppingItems(): Promise<ShoppingItemDTO[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(shoppingItems)
    .orderBy(
      asc(shoppingItems.isBought),
      desc(shoppingItems.boughtAt),
      desc(shoppingItems.createdAt),
      desc(shoppingItems.id)
    );

  return rows.map(serializeShoppingItem);
}
