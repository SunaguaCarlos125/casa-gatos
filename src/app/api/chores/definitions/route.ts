import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { createChore } from "@/lib/chores-service";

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
