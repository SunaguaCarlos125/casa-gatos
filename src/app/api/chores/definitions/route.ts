import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { createChore } from "@/lib/chores-service";
import { getDb } from "@/db";
import { chores } from "@/db/schema";

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      label?: unknown;
    } | null;

    const label = typeof body?.label === "string" ? body.label : "";
    const result = await createChore(label);

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { ok: true, chore: result.chore },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error en POST /api/chores/definitions:", err);
    return NextResponse.json(
      { error: "No se pudo agregar la tarea." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      id?: unknown;
    } | null;

    const id = typeof body?.id === "string" ? body.id.trim() : "";
    if (!id || id.length > 80) {
      return NextResponse.json(
        { error: "Tarea inválida." },
        { status: 400 }
      );
    }

    const db = getDb();
    const deleted = await db
      .delete(chores)
      .where(eq(chores.id, id))
      .returning({ id: chores.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "No se encontró esa tarea." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("Error en DELETE /api/chores/definitions:", err);
    return NextResponse.json(
      { error: "No se pudo quitar la tarea." },
      { status: 500 }
    );
  }
}
