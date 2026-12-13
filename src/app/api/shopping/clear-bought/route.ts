import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { shoppingItems } from "@/db/schema";

export async function DELETE() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(shoppingItems)
      .where(eq(shoppingItems.isBought, true))
      .returning({ id: shoppingItems.id });

    return NextResponse.json({
      ok: true,
      deletedCount: deleted.length,
    });
  } catch (err) {
    console.error("Error en DELETE /api/shopping/clear-bought:", err);
    return NextResponse.json(
      { error: "No se pudieron limpiar los comprados." },
      { status: 500 }
    );
  }
}
