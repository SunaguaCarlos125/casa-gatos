"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SelinaPeekingIllustration } from "./CatIcons";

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
      <div className="w-full">
        {/* Selina asomándose sobre la tarjeta del PIN */}
        <div className="-mb-4 flex justify-center">
          <SelinaPeekingIllustration className="relative z-10" />
        </div>

        <div className="w-full rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 pt-7 shadow-xs">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
              Casa de Gatos
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Ingresa la clave familiar para entrar
            </p>
          </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="family-pin"
              className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]"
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
              className="min-h-12 w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-cream)] px-4 text-center text-lg tracking-widest text-[var(--ink)] outline-none transition-colors focus:border-[#4F7A65] focus:bg-[var(--surface)]"
              autoFocus
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-center text-sm text-[var(--danger-text)]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="min-h-12 w-full rounded-2xl bg-[var(--btn-primary-bg)] px-4 text-base font-medium text-[var(--btn-primary-text)] transition-opacity hover:opacity-95 active:scale-[0.99] disabled:opacity-45"
          >
            {loading ? "Verificando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--ink-subtle)]">
          Tu dispositivo recordará la sesión de forma segura.
        </p>
        </div>
      </div>
    </main>
  );
}
