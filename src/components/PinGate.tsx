"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogoCatIcon } from "./CatIcons";

export function PinGate() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pin.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Clave incorrecta.");
        setPin("");
        return;
      }

      router.refresh();
    } catch {
      setError("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-8">
      <div className="w-full rounded-3xl border border-[#E6DDD1] bg-white p-6 shadow-xs">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2]">
            <LogoCatIcon size={38} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#2D2622]">
            Casa de Gatos
          </h1>
          <p className="mt-1 text-sm text-[#6E635B]">
            Ingresa la clave familiar para entrar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="family-pin"
              className="mb-1.5 block text-xs font-medium text-[#6E635B]"
            >
              Clave familiar
            </label>
            <input
              id="family-pin"
              type="password"
              inputMode="text"
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Escribe la clave..."
              disabled={loading}
              className="min-h-12 w-full rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] px-4 text-center text-lg tracking-widest text-[#2D2622] outline-none transition-colors focus:border-[#C26D4A] focus:bg-white"
              autoFocus
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#E7C2B7] bg-[#FDF1ED] px-3.5 py-2.5 text-center text-sm text-[#9A3B26]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="min-h-12 w-full rounded-2xl bg-[#2D2622] px-4 text-base font-medium text-[#FAF7F2] transition-opacity hover:opacity-95 active:scale-[0.99] disabled:opacity-45"
          >
            {loading ? "Verificando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#8C7E74]">
          Tu dispositivo recordará la sesión de forma segura.
        </p>
      </div>
    </main>
  );
}
