import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { shoppingItems } from "@/db/schema";
import { isValidMemberId } from "@/lib/constants";
import {
  getShoppingItems,
  parseOptionalPrice,
  serializeShoppingItem,
} from "@/lib/shopping-service";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const items = await getShoppingItems();
    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Error en GET /api/shopping:", err);
    return NextResponse.json(
      { error: "No se pudo cargar la lista de compras." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      quantity?: unknown;
      suggestedPrice?: unknown;
      addedBy?: unknown;
    } | null;

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const quantityRaw =
      typeof body?.quantity === "string" ? body.quantity.trim() : "";
    const quantity = quantityRaw.length > 0 ? quantityRaw.slice(0, 60) : null;

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "Escribe el nombre del producto (máximo 120 caracteres)." },
        { status: 400 }
      );
    }

    if (!isValidMemberId(body?.addedBy)) {
      return NextResponse.json(
        { error: "Persona inválida." },
        { status: 400 }
      );
    }

    const parsedSuggested = parseOptionalPrice(body?.suggestedPrice);
    if (!parsedSuggested.ok) {
      return NextResponse.json(
        { error: parsedSuggested.error },
        { status: 400 }
      );
    }

    const db = getDb();
    const [inserted] = await db
      .insert(shoppingItems)
      .values({
        name,
        quantity,
        suggestedPrice: parsedSuggested.value,
        addedBy: body.addedBy,
      })
      .returning();

    return NextResponse.json(
      { ok: true, item: serializeShoppingItem(inserted) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error en POST /api/shopping:", err);
    return NextResponse.json(
      { error: "No se pudo agregar el producto." },
      { status: 500 }
    );
  }
}
