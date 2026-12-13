import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { familyEvents } from "@/db/schema";
import {
  isValidEventDate,
  isValidEventTime,
  serializeFamilyEvent,
} from "@/lib/events-service";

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
      title?: unknown;
      eventDate?: unknown;
      eventTime?: unknown;
    } | null;

    const title = typeof body?.title === "string" ? body.title.trim() : "";
    if (!title || title.length > 120) {
      return NextResponse.json(
        { error: "Escribe el nombre del evento (máximo 120 caracteres)." },
        { status: 400 }
      );
    }

    if (!isValidEventDate(body?.eventDate)) {
      return NextResponse.json(
        { error: "Selecciona una fecha válida." },
        { status: 400 }
      );
    }

    if (!isValidEventTime(body?.eventTime)) {
      return NextResponse.json(
        { error: "Selecciona una hora válida." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(familyEvents)
      .set({
        title,
        eventDate: body.eventDate,
        eventTime: body.eventTime,
      })
      .where(eq(familyEvents.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Evento no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      event: serializeFamilyEvent(updated),
    });
  } catch (err) {
    console.error("Error en PATCH /api/events/[id]:", err);
    return NextResponse.json(
      { error: "No se pudo actualizar el evento." },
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
      .delete(familyEvents)
      .where(eq(familyEvents.id, id))
      .returning({ id: familyEvents.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Evento no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("Error en DELETE /api/events/[id]:", err);
    return NextResponse.json(
      { error: "No se pudo borrar el evento." },
      { status: 500 }
    );
  }
}
