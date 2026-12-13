"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChoreInfo,
  ChoreType,
  MEMBER_MAP,
  MemberId,
  PeriodKey,
  THEME_COOKIE_NAME,
  ThemeMode,
  getMemberPalette,
  isValidMemberId,
  isValidTheme,
} from "@/lib/constants";
import type { ChoresPayload } from "@/lib/chores-service";
import type { ShoppingItemDTO } from "@/lib/shopping-service";
import type { FamilyEventDTO } from "@/lib/events-service";
import {
  CatAvatar,
  EventsNavIcon,
  LogoCatIcon,
  ShoppingNavIcon,
  SummaryNavIcon,
  TasksNavIcon,
} from "./CatIcons";
import { MemberSelector } from "./MemberSelector";
import { LastActionInfo, TasksSection } from "./TasksSection";
import { SummarySection } from "./SummarySection";
import { ShoppingSection } from "./ShoppingSection";
import { EventsSection } from "./EventsSection";

type TabKey = "tasks" | "shopping" | "summary" | "events";

interface AppShellProps {
  initialMember: MemberId | null;
  initialTheme: ThemeMode;
  initialChores: ChoresPayload;
  initialShoppingItems: ShoppingItemDTO[];
  initialEvents: FamilyEventDTO[];
  todayLaPaz: string;
}

function persistMemberPreference(memberId: MemberId) {
  try {
    localStorage.setItem("gatos_member", memberId);
    document.cookie = `gatos_member=${memberId}; path=/; max-age=${
      365 * 24 * 60 * 60
    }; SameSite=Lax`;
  } catch {
    // Ignorar
  }
}

function persistThemePreference(theme: ThemeMode) {
  try {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_COOKIE_NAME, theme);
    document.cookie = `${THEME_COOKIE_NAME}=${theme}; path=/; max-age=${
      365 * 24 * 60 * 60
    }; SameSite=Lax`;
  } catch {
    // Ignorar
  }
}

export function AppShell({
  initialMember,
  initialTheme,
  initialChores,
  initialShoppingItems,
  initialEvents,
  todayLaPaz,
}: AppShellProps) {
  const router = useRouter();
  const [memberId, setMemberId] = useState<MemberId | null>(initialMember);
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);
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

  // Estado Eventos
  const [events, setEvents] = useState<FamilyEventDTO[]>(initialEvents);
  const [eventError, setEventError] = useState<string | null>(null);

  // Animación corta con carita de Selina al agregar tarea o evento
  const [selinaNotice, setSelinaNotice] = useState<{
    key: number;
    text: string;
  } | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showSelinaPop = useCallback((text: string) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setSelinaNotice({ key: Date.now(), text });
    noticeTimerRef.current = setTimeout(() => {
      setSelinaNotice(null);
    }, 2300);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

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
    try {
      const storedTheme = localStorage.getItem(THEME_COOKIE_NAME);
      if (isValidTheme(storedTheme) && storedTheme !== theme) {
        setTheme(storedTheme);
        document.documentElement.dataset.theme = storedTheme;
      }
    } catch {
      // Ignorar
    }
  }, [memberId, theme]);

  function handleChangeTheme(nextTheme: ThemeMode) {
    setTheme(nextTheme);
    persistThemePreference(nextTheme);
  }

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

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { events: FamilyEventDTO[] };
      if (Array.isArray(data.events)) {
        setEvents(data.events);
      }
    } catch {
      // Silencioso en refrescos automáticos
    }
  }, [router]);

  const refreshAll = useCallback(() => {
    void fetchChores(periodRef.current, false);
    void fetchShopping();
    void fetchEvents();
  }, [fetchChores, fetchShopping, fetchEvents]);

  // Actualiza al volver a la app y cada 30 segundos SOLO mientras esté visible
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

  async function handleAddChore(label: string): Promise<boolean> {
    setChoreError(null);
    try {
      const res = await fetch("/api/chores/definitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label }),
      });

      if (res.status === 401) {
        router.refresh();
        return false;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        chore?: ChoreInfo;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.chore) {
        throw new Error(data.error || "No se pudo agregar la tarea.");
      }

      const added = data.chore;
      setChores((prev) => ({
        ...prev,
        chores: [...prev.chores, added],
        counts: {
          carlos: { ...prev.counts.carlos, [added.id]: 0 },
          kevin: { ...prev.counts.kevin, [added.id]: 0 },
          miauma: { ...prev.counts.miauma, [added.id]: 0 },
        },
      }));
      showSelinaPop("¡Selina anotó la tarea!");
      return true;
    } catch (err) {
      setChoreError(
        err instanceof Error ? err.message : "No se pudo agregar la tarea."
      );
      return false;
    }
  }

  async function handleDeleteChore(choreId: string): Promise<boolean> {
    setChoreError(null);
    try {
      const res = await fetch("/api/chores/definitions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: choreId }),
      });

      if (res.status === 401) {
        router.refresh();
        return false;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudo quitar la tarea.");
      }

      setChores((prev) => ({
        ...prev,
        chores: prev.chores.filter((c) => c.id !== choreId),
      }));
      if (lastAction?.choreType === choreId) {
        setLastAction(null);
      }
      return true;
    } catch (err) {
      setChoreError(
        err instanceof Error ? err.message : "No se pudo quitar la tarea."
      );
      return false;
    }
  }

  // Operaciones de Compras
  async function handleAddShopping(
    name: string,
    quantity: string,
    suggestedPrice: string
  ): Promise<boolean> {
    if (!memberId) return false;
    setShoppingError(null);
    try {
      const res = await fetch("/api/shopping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          quantity,
          suggestedPrice: suggestedPrice || null,
          addedBy: memberId,
        }),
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

  async function handleMarkBought(
    item: ShoppingItemDTO,
    paidPrice: string
  ): Promise<boolean> {
    if (!memberId) return false;
    setShoppingError(null);

    try {
      const res = await fetch(`/api/shopping/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isBought: true,
          memberId,
          paidPrice: paidPrice || null,
        }),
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
        throw new Error(data.error || "No se pudo marcar como comprado.");
      }
      setShoppingItems((curr) =>
        curr.map((it) => (it.id === item.id ? data.item! : it))
      );
      return true;
    } catch (err) {
      setShoppingError(
        err instanceof Error ? err.message : "Error al marcar como comprado."
      );
      return false;
    }
  }

  async function handleUnmarkBought(item: ShoppingItemDTO) {
    setShoppingError(null);
    const prevItems = shoppingItems;

    // Optimista: desmarca y borra el total pagado
    setShoppingItems((curr) =>
      curr.map((it) =>
        it.id === item.id
          ? {
              ...it,
              isBought: false,
              boughtBy: null,
              boughtAt: null,
              paidPrice: null,
            }
          : it
      )
    );

    try {
      const res = await fetch(`/api/shopping/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBought: false }),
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
        throw new Error(data.error || "No se pudo desmarcar el producto.");
      }
      setShoppingItems((curr) =>
        curr.map((it) => (it.id === item.id ? data.item! : it))
      );
    } catch (err) {
      setShoppingItems(prevItems);
      setShoppingError(
        err instanceof Error ? err.message : "Error al desmarcar el producto."
      );
    }
  }

  async function handleEditShopping(
    id: number,
    name: string,
    quantity: string,
    suggestedPrice: string
  ): Promise<boolean> {
    setShoppingError(null);
    try {
      const res = await fetch(`/api/shopping/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          quantity,
          suggestedPrice: suggestedPrice || null,
        }),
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

  async function handleEditPaidPrice(
    id: number,
    paidPrice: string
  ): Promise<boolean> {
    setShoppingError(null);
    try {
      const res = await fetch(`/api/shopping/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paidPrice: paidPrice || null }),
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
        throw new Error(data.error || "No se pudo actualizar el precio.");
      }
      setShoppingItems((curr) =>
        curr.map((it) => (it.id === id ? data.item! : it))
      );
      return true;
    } catch (err) {
      setShoppingError(
        err instanceof Error ? err.message : "No se pudo actualizar el precio."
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

  // Operaciones de Eventos
  function sortEvents(list: FamilyEventDTO[]): FamilyEventDTO[] {
    return [...list].sort((a, b) => {
      if (a.eventDate !== b.eventDate)
        return a.eventDate.localeCompare(b.eventDate);
      if (a.eventTime !== b.eventTime)
        return a.eventTime.localeCompare(b.eventTime);
      return a.id - b.id;
    });
  }

  async function handleAddEvent(
    title: string,
    eventDate: string,
    eventTime: string
  ): Promise<boolean> {
    setEventError(null);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, eventDate, eventTime }),
      });
      if (res.status === 401) {
        router.refresh();
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        event?: FamilyEventDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.event) {
        throw new Error(data.error || "No se pudo guardar el evento.");
      }
      setEvents((prev) => sortEvents([...prev, data.event!]));
      showSelinaPop("¡Selina agendó el evento!");
      return true;
    } catch (err) {
      setEventError(
        err instanceof Error ? err.message : "No se pudo guardar el evento."
      );
      return false;
    }
  }

  async function handleEditEvent(
    id: number,
    title: string,
    eventDate: string,
    eventTime: string
  ): Promise<boolean> {
    setEventError(null);
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, eventDate, eventTime }),
      });
      if (res.status === 401) {
        router.refresh();
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        event?: FamilyEventDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.event) {
        throw new Error(data.error || "No se pudo actualizar el evento.");
      }
      setEvents((prev) =>
        sortEvents(prev.map((ev) => (ev.id === id ? data.event! : ev)))
      );
      return true;
    } catch (err) {
      setEventError(
        err instanceof Error ? err.message : "No se pudo actualizar el evento."
      );
      return false;
    }
  }

  async function handleDeleteEvent(id: number): Promise<boolean> {
    setEventError(null);
    const prevEvents = events;
    setEvents((curr) => curr.filter((ev) => ev.id !== id));
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        setEvents(prevEvents);
        router.refresh();
        return false;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudo borrar el evento.");
      }
      return true;
    } catch (err) {
      setEvents(prevEvents);
      setEventError(
        err instanceof Error ? err.message : "No se pudo borrar el evento."
      );
      return false;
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
        theme={theme}
        onSelect={handleSelectMember}
        onChangeTheme={handleChangeTheme}
      />
    );
  }

  const currentMember = MEMBER_MAP[memberId];
  const currentPalette = getMemberPalette(currentMember, theme);
  const pendingShoppingCount = shoppingItems.filter((i) => !i.isBought).length;

  return (
    <div className="flex min-h-dvh flex-col pb-24">
      {/* Encabezado minimalista */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-warm)] bg-[var(--bg-cream)]/95 px-4 py-3 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LogoCatIcon size={30} />
            <span className="text-base font-semibold tracking-tight text-[var(--ink)]">
              Casa de Gatos
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSwitcher(true)}
              style={{
                backgroundColor: currentPalette.softBg,
                borderColor: currentPalette.border,
                color: currentPalette.text,
              }}
              className="flex min-h-12 items-center gap-2 rounded-full border pl-1.5 pr-3 text-sm font-medium transition-opacity active:opacity-80"
              aria-label={`Cambiar persona o tema (actual: ${currentMember.name})`}
            >
              <CatAvatar
                variant={currentMember.catVariant}
                color={currentPalette.color}
                size={28}
              />
              <span>{currentMember.name}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink-muted)] active:bg-[var(--surface-soft)]"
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
            theme={theme}
            chores={chores}
            period={period}
            loadingPeriod={loadingPeriod}
            onChangePeriod={handleChangePeriod}
            onIncrement={handleIncrementChore}
            onUndo={handleUndoChore}
            onAddChore={handleAddChore}
            onDeleteChore={handleDeleteChore}
            lastAction={lastAction}
            errorMessage={choreError}
            onDismissError={() => setChoreError(null)}
          />
        )}

        {activeTab === "shopping" && (
          <ShoppingSection
            activeMemberId={memberId}
            theme={theme}
            items={shoppingItems}
            onAdd={handleAddShopping}
            onMarkBought={handleMarkBought}
            onUnmarkBought={handleUnmarkBought}
            onEdit={handleEditShopping}
            onEditPaidPrice={handleEditPaidPrice}
            onDelete={handleDeleteShopping}
            onClearBought={handleClearBought}
            errorMessage={shoppingError}
            onDismissError={() => setShoppingError(null)}
          />
        )}

        {activeTab === "summary" && (
          <SummarySection
            theme={theme}
            chores={chores}
            period={period}
            loadingPeriod={loadingPeriod}
            onChangePeriod={handleChangePeriod}
          />
        )}

        {activeTab === "events" && (
          <EventsSection
            activeMemberId={memberId}
            theme={theme}
            todayISO={todayLaPaz}
            events={events}
            onAdd={handleAddEvent}
            onEdit={handleEditEvent}
            onDelete={handleDeleteEvent}
            errorMessage={eventError}
            onDismissError={() => setEventError(null)}
          />
        )}
      </main>

      {/* Notificación corta con carita de Selina al agregar tarea o evento */}
      {selinaNotice && (
        <div
          key={selinaNotice.key}
          role="status"
          aria-live="polite"
          className="animate-selina-pop pointer-events-none fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 shadow-md"
        >
          <LogoCatIcon size={24} />
          <span className="whitespace-nowrap text-xs font-semibold text-[var(--ink)]">
            {selinaNotice.text}
          </span>
        </div>
      )}

      {/* Navegación inferior fija (4 pestañas adaptadas a 360 px) */}
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-[var(--border-warm)] bg-[var(--surface)]/95 px-1.5 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs"
      >
        <div className="grid grid-cols-4 gap-0.5 py-1.5">
          {(
            [
              { id: "tasks", label: "Tareas" },
              { id: "shopping", label: "Compras" },
              { id: "summary", label: "Resumen" },
              { id: "events", label: "Eventos" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--surface-soft)] text-[var(--ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative">
                  {tab.id === "tasks" && <TasksNavIcon active={active} />}
                  {tab.id === "shopping" && <ShoppingNavIcon active={active} />}
                  {tab.id === "summary" && <SummaryNavIcon active={active} />}
                  {tab.id === "events" && <EventsNavIcon active={active} />}
                  {tab.id === "shopping" && pendingShoppingCount > 0 && (
                    <span
                      style={{ backgroundColor: currentPalette.color }}
                      className="absolute -top-1 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                      aria-label={`${pendingShoppingCount} pendientes`}
                    >
                      {pendingShoppingCount}
                    </span>
                  )}
                </span>
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showSwitcher && (
        <MemberSelector
          currentMember={memberId}
          theme={theme}
          onSelect={handleSelectMember}
          onChangeTheme={handleChangeTheme}
          onClose={() => setShowSwitcher(false)}
          isModal
        />
      )}
    </div>
  );
}
