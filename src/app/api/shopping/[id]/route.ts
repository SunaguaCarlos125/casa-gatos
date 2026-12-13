import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { shoppingItems } from "@/db/schema";
import { isValidMemberId } from "@/lib/constants";
import {
  parseOptionalPrice,
  serializeShoppingItem,
} from "@/lib/shopping-service";

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      quantity?: unknown;
      suggestedPrice?: unknown;
      paidPrice?: unknown;
      isBought?: unknown;
      memberId?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
    }

    const updates: {
      name?: string;
      quantity?: string | null;
      suggestedPrice?: string | null;
      paidPrice?: string | null;
      isBought?: boolean;
      boughtBy?: string | null;
      boughtAt?: Date | null;
    } = {};

    if (typeof body.name === "string") {
      const trimmed = body.name.trim();
      if (!trimmed || trimmed.length > 120) {
        return NextResponse.json(
          { error: "El nombre del producto no puede estar vacío." },
          { status: 400 }
        );
      }
      updates.name = trimmed;
    }

    if (body.quantity !== undefined) {
      if (body.quantity === null || body.quantity === "") {
        updates.quantity = null;
      } else if (typeof body.quantity === "string") {
        const trimmed = body.quantity.trim();
        updates.quantity = trimmed.length > 0 ? trimmed.slice(0, 60) : null;
      }
    }

    if (body.suggestedPrice !== undefined) {
      const parsedSuggested = parseOptionalPrice(body.suggestedPrice);
      if (!parsedSuggested.ok) {
        return NextResponse.json(
          { error: parsedSuggested.error },
          { status: 400 }
        );
      }
      updates.suggestedPrice = parsedSuggested.value;
    }

    if (typeof body.isBought === "boolean") {
      updates.isBought = body.isBought;
      if (body.isBought) {
        if (!isValidMemberId(body.memberId)) {
          return NextResponse.json(
            { error: "Falta indicar quién compró el producto." },
            { status: 400 }
          );
        }
        updates.boughtBy = body.memberId;
        updates.boughtAt = new Date();
        if (body.paidPrice !== undefined) {
          const parsedPaid = parseOptionalPrice(body.paidPrice);
          if (!parsedPaid.ok) {
            return NextResponse.json(
              { error: parsedPaid.error },
              { status: 400 }
            );
          }
          updates.paidPrice = parsedPaid.value;
        } else {
          updates.paidPrice = null;
        }
      } else {
        // Al desmarcar, siempre borramos quién compró, cuándo y el total pagado
        updates.boughtBy = null;
        updates.boughtAt = null;
        updates.paidPrice = null;
      }
    } else if (body.paidPrice !== undefined) {
      const parsedPaid = parseOptionalPrice(body.paidPrice);
      if (!parsedPaid.ok) {
        return NextResponse.json(
          { error: parsedPaid.error },
          { status: 400 }
        );
      }
      updates.paidPrice = parsedPaid.value;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No hay cambios para guardar." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(shoppingItems)
      .set(updates)
      .where(eq(shoppingItems.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      item: serializeShoppingItem(updated),
    });
  } catch (err) {
    console.error("Error en PATCH /api/shopping/[id]:", err);
    return NextResponse.json(
      { error: "No se pudo actualizar el producto." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(shoppingItems)
      .where(eq(shoppingItems.id, id))
      .returning({ id: shoppingItems.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("Error en DELETE /api/shopping/[id]:", err);
    return NextResponse.json(
      { error: "No se pudo borrar el producto." },
      { status: 500 }
    );
  }
}
