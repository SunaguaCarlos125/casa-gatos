import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/db";
import { choreLogs } from "@/db/schema";
import {
  isValidChoreType,
  isValidMemberId,
  isValidPeriod,
  PeriodKey,
} from "@/lib/constants";
import { getChoresSummary } from "@/lib/chores-service";

export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const periodParam = request.nextUrl.searchParams.get("period") ?? "week";
  const period: PeriodKey = isValidPeriod(periodParam) ? periodParam : "week";

  try {
    const data = await getChoresSummary(period);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Error en GET /api/chores:", err);
    return NextResponse.json(
      { error: "No se pudieron cargar las tareas." },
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
      memberId?: unknown;
      choreType?: unknown;
    } | null;

    if (!isValidMemberId(body?.memberId) || !isValidChoreType(body?.choreType)) {
      return NextResponse.json(
        { error: "Persona o tarea inválida." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [inserted] = await db
      .insert(choreLogs)
      .values({
        memberId: body.memberId,
        choreType: body.choreType,
      })
      .returning();

    return NextResponse.json(
      {
        ok: true,
        log: {
          id: inserted.id,
          memberId: inserted.memberId,
          choreType: inserted.choreType,
          createdAt: inserted.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error en POST /api/chores:", err);
    return NextResponse.json(
      { error: "No se pudo guardar el registro." },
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
      memberId?: unknown;
      choreType?: unknown;
    } | null;

    if (!isValidMemberId(body?.memberId)) {
      return NextResponse.json(
        { error: "Persona inválida." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Si viene un ID específico, borramos exactamente ese registro de esa persona
    if (typeof body?.id === "number" && Number.isInteger(body.id)) {
      const deleted = await db
        .delete(choreLogs)
        .where(
          and(eq(choreLogs.id, body.id), eq(choreLogs.memberId, body.memberId))
        )
        .returning();

      if (deleted.length === 0) {
        return NextResponse.json(
          { error: "No se encontró ese registro para deshacer." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        deletedId: deleted[0].id,
        choreType: deleted[0].choreType,
      });
    }

    // Si no viene ID, borramos el último registro de esa persona (y tarea si se indicó)
    const conditions = [eq(choreLogs.memberId, body.memberId)];
    if (isValidChoreType(body?.choreType)) {
      conditions.push(eq(choreLogs.choreType, body.choreType));
    }

    const latest = await db
      .select({ id: choreLogs.id, choreType: choreLogs.choreType })
      .from(choreLogs)
      .where(and(...conditions))
      .orderBy(desc(choreLogs.createdAt), desc(choreLogs.id))
      .limit(1);

    if (latest.length === 0) {
      return NextResponse.json(
        { error: "No hay registros para deshacer." },
        { status: 404 }
      );
    }

    await db.delete(choreLogs).where(eq(choreLogs.id, latest[0].id));

    return NextResponse.json({
      ok: true,
      deletedId: latest[0].id,
      choreType: latest[0].choreType,
    });
  } catch (err) {
    console.error("Error en DELETE /api/chores:", err);
    return NextResponse.json(
      { error: "No se pudo deshacer el registro." },
      { status: 500 }
    );
  }
}
