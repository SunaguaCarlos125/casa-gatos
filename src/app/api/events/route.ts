import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { familyEvents } from "@/db/schema";
import {
  getFamilyEvents,
  isValidEventDate,
  isValidEventTime,
  serializeFamilyEvent,
} from "@/lib/events-service";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const events = await getFamilyEvents();
    return NextResponse.json(
      { events },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Error en GET /api/events:", err);
    return NextResponse.json(
      { error: "No se pudieron cargar los eventos." },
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
    const [inserted] = await db
      .insert(familyEvents)
      .values({
        title,
        eventDate: body.eventDate,
        eventTime: body.eventTime,
      })
      .returning();

    return NextResponse.json(
      { ok: true, event: serializeFamilyEvent(inserted) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error en POST /api/events:", err);
    return NextResponse.json(
      { error: "No se pudo guardar el evento." },
      { status: 500 }
    );
  }
}
