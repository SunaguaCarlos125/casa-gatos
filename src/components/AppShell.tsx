"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChoreType,
  MEMBER_MAP,
  MemberId,
  PeriodKey,
  isValidMemberId,
} from "@/lib/constants";
import { ChoresPayload } from "@/lib/chores-service";
import { ShoppingItemDTO } from "@/lib/shopping-service";
import {
  CatAvatar,
  LogoCatIcon,
  ShoppingNavIcon,
  SummaryNavIcon,
  TasksNavIcon,
} from "./CatIcons";
import { MemberSelector } from "./MemberSelector";
import { LastActionInfo, TasksSection } from "./TasksSection";
import { SummarySection } from "./SummarySection";
import { ShoppingSection } from "./ShoppingSection";

type TabKey = "tasks" | "shopping" | "summary";

interface AppShellProps {
  initialMember: MemberId | null;
  initialChores: ChoresPayload;
  initialShoppingItems: ShoppingItemDTO[];
}

function persistMemberPreference(memberId: MemberId) {
  try {
    localStorage.setItem("gatos_member", memberId);
    document.cookie = `gatos_member=${memberId}; path=/; max-age=${
      365 * 24 * 60 * 60
    }; SameSite=Lax`;
  } catch {
    // Ignorar si almacenamiento local está restringido
  }
}

export function AppShell({
  initialMember,
  initialChores,
  initialShoppingItems,
}: AppShellProps) {
  const router = useRouter();
  const [memberId, setMemberId] = useState<MemberId | null>(initialMember);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("tasks");
  const [loggingOut, setLoggingOut] = useState(false);

  // Estado Tareas
  const [period, setPeriod] = useState<PeriodKey>(initialChores.period);
  const [chores, setChores] = useState<ChoresPayload>(initialChores);
  const [loadingPeriod, setLoadingPeriod] = useState(false);
  const [choreError, setChoreError] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<LastActionInfo | null>(null);

  // Estado Compras
  const [shoppingItems, setShoppingItems] =
    useState<ShoppingItemDTO[]>(initialShoppingItems);
  const [shoppingError, setShoppingError] = useState<string | null>(null);

  const periodRef = useRef<PeriodKey>(period);
  periodRef.current = period;

  useEffect(() => {
    if (!memberId) {
      try {
        const stored = localStorage.getItem("gatos_member");
        if (isValidMemberId(stored)) {
          setMemberId(stored);
        }
      } catch {
        // Ignorar
      }
    }
  }, [memberId]);

  const fetchChores = useCallback(
    async (targetPeriod: PeriodKey, showSpinner = false) => {
      if (showSpinner) setLoadingPeriod(true);
      try {
        const res = await fetch(`/api/chores?period=${targetPeriod}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.refresh();
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as ChoresPayload;
        if (periodRef.current === targetPeriod) {
          setChores(data);
        }
      } catch {
        // Silencioso en refrescos automáticos
      } finally {
        if (showSpinner) setLoadingPeriod(false);
      }
    },
    [router]
  );

  const fetchShopping = useCallback(async () => {
    try {
      const res = await fetch("/api/shopping", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { items: ShoppingItemDTO[] };
      if (Array.isArray(data.items)) {
        setShoppingItems(data.items);
      }
    } catch {
      // Silencioso en refrescos automáticos
    }
  }, [router]);

  const refreshAll = useCallback(() => {
    void fetchChores(periodRef.current, false);
    void fetchShopping();
  }, [fetchChores, fetchShopping]);

  // Actualiza al abrir/volver a la app y cada 30 segundos SOLO mientras esté visible
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    function startPolling() {
      if (intervalId) return;
      intervalId = setInterval(() => {
        if (document.visibilityState === "visible") {
          refreshAll();
        }
      }, 30_000);
    }

    function stopPolling() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        refreshAll();
        startPolling();
      } else {
        stopPolling();
      }
    }

    function handleFocus() {
      if (document.visibilityState === "visible") {
        refreshAll();
      }
    }

    if (document.visibilityState === "visible") {
      startPolling();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refreshAll]);

  function handleChangePeriod(nextPeriod: PeriodKey) {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    periodRef.current = nextPeriod;
    void fetchChores(nextPeriod, true);
  }

  function adjustLocalCount(
    targetMember: MemberId,
    choreType: ChoreType,
    delta: number
  ) {
    setChores((prev) => {
      const currentVal = prev.counts[targetMember]?.[choreType] ?? 0;
      return {
        ...prev,
        counts: {
          ...prev.counts,
          [targetMember]: {
            ...prev.counts[targetMember],
            [choreType]: Math.max(0, currentVal + delta),
          },
        },
      };
    });
  }

  async function handleIncrementChore(choreType: ChoreType) {
    if (!memberId) return;
    setChoreError(null);

    adjustLocalCount(memberId, choreType, 1);
    setLastAction({ choreType, memberId });

    try {
      const res = await fetch("/api/chores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, choreType }),
      });

      if (res.status === 401) {
        adjustLocalCount(memberId, choreType, -1);
        router.refresh();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        log?: { id: number };
        error?: string;
      };

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudo guardar el registro.");
      }

      if (data.log?.id) {
        setLastAction({ choreType, memberId, logId: data.log.id });
      }
    } catch (err) {
      adjustLocalCount(memberId, choreType, -1);
      setLastAction(null);
      setChoreError(
        err instanceof Error
          ? `${err.message} Se revirtió el cambio.`
          : "Sin conexión. Se revirtió el cambio."
      );
    }
  }

  async function handleUndoChore(choreType: ChoreType, logId?: number) {
    if (!memberId) return;
    const currentCount = chores.counts[memberId]?.[choreType] ?? 0;
    if (currentCount <= 0) return;

    setChoreError(null);
    adjustLocalCount(memberId, choreType, -1);

    try {
      const res = await fetch("/api/chores", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId,
          choreType,
          ...(typeof logId === "number" ? { id: logId } : {}),
        }),
      });

      if (res.status === 401) {
        adjustLocalCount(memberId, choreType, 1);
        router.refresh();
        return;
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudo deshacer.");
      }

      setLastAction(null);
    } catch (err) {
      adjustLocalCount(memberId, choreType, 1);
      setChoreError(
        err instanceof Error ? err.message : "No se pudo deshacer el registro."
      );
    }
  }

  // Operaciones de Compras
  async function handleAddShopping(
    name: string,
    quantity: string
  ): Promise<boolean> {
    if (!memberId) return false;
    setShoppingError(null);
    try {
      const res = await fetch("/api/shopping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, quantity, addedBy: memberId }),
      });
      if (res.status === 401) {
        router.refresh();
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: ShoppingItemDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        throw new Error(data.error || "No se pudo agregar el producto.");
      }
      setShoppingItems((prev) => [data.item!, ...prev]);
      return true;
    } catch (err) {
      setShoppingError(
        err instanceof Error ? err.message : "No se pudo agregar el producto."
      );
      return false;
    }
  }

  async function handleToggleBought(item: ShoppingItemDTO) {
    if (!memberId) return;
    setShoppingError(null);

    const nextBought = !item.isBought;
    const prevItems = shoppingItems;

    // Optimista
    setShoppingItems((curr) =>
      curr.map((it) =>
        it.id === item.id
          ? {
              ...it,
              isBought: nextBought,
              boughtBy: nextBought ? memberId : null,
              boughtAt: nextBought ? new Date().toISOString() : null,
            }
          : it
      )
    );

    try {
      const res = await fetch(`/api/shopping/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBought: nextBought, memberId }),
      });
      if (res.status === 401) {
        setShoppingItems(prevItems);
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: ShoppingItemDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        throw new Error(data.error || "No se pudo actualizar el producto.");
      }
      setShoppingItems((curr) =>
        curr.map((it) => (it.id === item.id ? data.item! : it))
      );
    } catch (err) {
      setShoppingItems(prevItems);
      setShoppingError(
        err instanceof Error ? err.message : "Error al actualizar el producto."
      );
    }
  }

  async function handleEditShopping(
    id: number,
    name: string,
    quantity: string
  ): Promise<boolean> {
    setShoppingError(null);
    try {
      const res = await fetch(`/api/shopping/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, quantity }),
      });
      if (res.status === 401) {
        router.refresh();
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: ShoppingItemDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        throw new Error(data.error || "No se pudo guardar el cambio.");
      }
      setShoppingItems((curr) =>
        curr.map((it) => (it.id === id ? data.item! : it))
      );
      return true;
    } catch (err) {
      setShoppingError(
        err instanceof Error ? err.message : "No se pudo editar el producto."
      );
      return false;
    }
  }

  async function handleDeleteShopping(id: number) {
    setShoppingError(null);
    const prevItems = shoppingItems;
    setShoppingItems((curr) => curr.filter((it) => it.id !== id));

    try {
      const res = await fetch(`/api/shopping/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        setShoppingItems(prevItems);
        router.refresh();
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudo borrar el producto.");
      }
    } catch (err) {
      setShoppingItems(prevItems);
      setShoppingError(
        err instanceof Error ? err.message : "No se pudo borrar el producto."
      );
    }
  }

  async function handleClearBought() {
    setShoppingError(null);
    const prevItems = shoppingItems;
    setShoppingItems((curr) => curr.filter((it) => !it.isBought));

    try {
      const res = await fetch("/api/shopping/clear-bought", {
        method: "DELETE",
      });
      if (res.status === 401) {
        setShoppingItems(prevItems);
        router.refresh();
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudieron limpiar los comprados.");
      }
    } catch (err) {
      setShoppingItems(prevItems);
      setShoppingError(
        err instanceof Error
          ? err.message
          : "No se pudieron limpiar los comprados."
      );
    }
  }

  function handleSelectMember(next: MemberId) {
    setMemberId(next);
    persistMemberPreference(next);
    setShowSwitcher(false);
    setLastAction(null);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  if (!memberId) {
    return (
      <MemberSelector
        currentMember={null}
        onSelect={handleSelectMember}
      />
    );
  }

  const currentMember = MEMBER_MAP[memberId];
  const pendingShoppingCount = shoppingItems.filter((i) => !i.isBought).length;

  return (
    <div className="flex min-h-dvh flex-col pb-24">
      {/* Encabezado minimalista */}
      <header className="sticky top-0 z-30 border-b border-[#E6DDD1] bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LogoCatIcon size={26} />
            <span className="text-base font-semibold tracking-tight text-[#2D2622]">
              Casa de Gatos
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSwitcher(true)}
              style={{
                backgroundColor: currentMember.softBg,
                borderColor: currentMember.border,
                color: currentMember.text,
              }}
              className="flex min-h-12 items-center gap-2 rounded-full border pl-1.5 pr-3 text-sm font-medium transition-opacity active:opacity-80"
              aria-label={`Cambiar persona (actual: ${currentMember.name})`}
            >
              <CatAvatar
                variant={currentMember.catVariant}
                color={currentMember.color}
                size={28}
              />
              <span>{currentMember.name}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-[#E6DDD1] bg-white px-2.5 text-xs font-medium text-[#6E635B] active:bg-[#F4EFE7]"
              title="Salir de la sesión"
              aria-label="Cerrar sesión"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 px-4 py-4">
        {activeTab === "tasks" && (
          <TasksSection
            activeMemberId={memberId}
            chores={chores}
            period={period}
            loadingPeriod={loadingPeriod}
            onChangePeriod={handleChangePeriod}
            onIncrement={handleIncrementChore}
            onUndo={handleUndoChore}
            lastAction={lastAction}
            errorMessage={choreError}
            onDismissError={() => setChoreError(null)}
          />
        )}

        {activeTab === "shopping" && (
          <ShoppingSection
            activeMemberId={memberId}
            items={shoppingItems}
            onAdd={handleAddShopping}
            onToggleBought={handleToggleBought}
            onEdit={handleEditShopping}
            onDelete={handleDeleteShopping}
            onClearBought={handleClearBought}
            errorMessage={shoppingError}
            onDismissError={() => setShoppingError(null)}
          />
        )}

        {activeTab === "summary" && (
          <SummarySection
            chores={chores}
            period={period}
            loadingPeriod={loadingPeriod}
            onChangePeriod={handleChangePeriod}
          />
        )}
      </main>

      {/* Navegación inferior fija */}
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-[#E6DDD1] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs"
      >
        <div className="grid grid-cols-3 gap-1 py-1.5">
          {(
            [
              { id: "tasks", label: "Tareas" },
              { id: "shopping", label: "Compras" },
              { id: "summary", label: "Resumen" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#FAF7F2] text-[#2D2622]"
                    : "text-[#7A6F67] hover:text-[#2D2622]"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative">
                  {tab.id === "tasks" && <TasksNavIcon active={active} />}
                  {tab.id === "shopping" && <ShoppingNavIcon active={active} />}
                  {tab.id === "summary" && <SummaryNavIcon active={active} />}
                  {tab.id === "shopping" && pendingShoppingCount > 0 && (
                    <span
                      className="absolute -top-1 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C26D4A] px-1 text-[10px] font-bold text-white"
                      aria-label={`${pendingShoppingCount} pendientes`}
                    >
                      {pendingShoppingCount}
                    </span>
                  )}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showSwitcher && (
        <MemberSelector
          currentMember={memberId}
          onSelect={handleSelectMember}
          onClose={() => setShowSwitcher(false)}
          isModal
        />
      )}
    </div>
  );
}
