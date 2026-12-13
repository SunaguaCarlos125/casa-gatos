import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { ShoppingItemRow, shoppingItems } from "@/db/schema";
import { MemberId, isValidMemberId } from "./constants";

export interface ShoppingItemDTO {
  id: number;
  name: string;
  quantity: string | null;
  addedBy: MemberId;
  createdAt: string;
  isBought: boolean;
  boughtBy: MemberId | null;
  boughtAt: string | null;
}

export function serializeShoppingItem(row: ShoppingItemRow): ShoppingItemDTO {
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity ?? null,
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
