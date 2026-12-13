import { NextResponse } from "next/server";
import { setSessionCookie, verifyPinWithRateLimit } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      pin?: unknown;
    } | null;

    const pin = typeof body?.pin === "string" ? body.pin.trim() : "";
    if (!pin) {
      return NextResponse.json(
        { error: "Ingresa la clave familiar." },
        { status: 400 }
      );
    }

    const result = await verifyPinWithRateLimit(pin);

    if (result.ok) {
      await setSessionCookie();
      return NextResponse.json({ ok: true });
    }

    if (result.locked) {
      const minutes = Math.max(1, Math.ceil(result.retryAfterSeconds / 60));
      return NextResponse.json(
        {
          error: `Demasiados intentos fallidos. Espera ${minutes} min e inténtalo de nuevo.`,
          retryAfterSeconds: result.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        error: `Clave incorrecta. Te quedan ${result.remainingAttempts} ${
          result.remainingAttempts === 1 ? "intento" : "intentos"
        }.`,
        remainingAttempts: result.remainingAttempts,
      },
      { status: 401 }
    );
  } catch (err) {
    console.error("Error en /api/auth/login:", err);
    return NextResponse.json(
      { error: "No se pudo verificar la clave. Revisa la configuración." },
      { status: 500 }
    );
  }
}
