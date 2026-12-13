import { asc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { choreLogs, chores } from "@/db/schema";
import {
  ChoreInfo,
  DEFAULT_CHORES,
  MEMBERS,
  MemberId,
  PeriodKey,
  isValidMemberId,
} from "./constants";
import { getPeriodBounds } from "./dates";

export type ChoreCounts = Record<MemberId, Record<string, number>>;

export interface ChoresPayload {
  period: PeriodKey;
  periodLabel: string;
  chores: ChoreInfo[];
  counts: ChoreCounts;
  serverTime: string;
}

export function createEmptyCounts(choreList: readonly ChoreInfo[]): ChoreCounts {
  const counts = {} as ChoreCounts;
  for (const m of MEMBERS) {
    counts[m.id] = {};
    for (const c of choreList) {
      counts[m.id][c.id] = 0;
    }
  }
  return counts;
}

export async function getChoresList(): Promise<ChoreInfo[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: chores.id,
      label: chores.label,
      sortOrder: chores.sortOrder,
    })
    .from(chores)
    .orderBy(asc(chores.sortOrder), asc(chores.createdAt));

  if (rows.length === 0) {
    return [...DEFAULT_CHORES];
  }
  return rows;
}

export async function choreExists(choreId: string): Promise<boolean> {
  if (!choreId || choreId.length > 80) return false;
  const db = getDb();
  const found = await db
    .select({ id: chores.id })
    .from(chores)
    .where(eq(chores.id, choreId))
    .limit(1);
  return found.length > 0;
}

function slugifyChoreName(label: string): string {
  const base = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
  return base || "tarea";
}

export async function createChore(
  rawLabel: string
): Promise<{ ok: true; chore: ChoreInfo } | { ok: false; error: string; status: number }> {
  const label = rawLabel.trim().replace(/\s+/g, " ");
  if (!label || label.length > 80) {
    return {
      ok: false,
      error: "Escribe el nombre de la tarea (máximo 80 caracteres).",
      status: 400,
    };
  }

  const existing = await getChoresList();
  const normalizedTarget = label.toLowerCase();
  if (existing.some((c) => c.label.trim().toLowerCase() === normalizedTarget)) {
    return {
      ok: false,
      error: "Ya existe una tarea con ese nombre.",
      status: 409,
    };
  }

  const existingIds = new Set(existing.map((c) => c.id));
  const baseSlug = slugifyChoreName(label);
  let candidateId = baseSlug;
  let suffix = 2;
  while (existingIds.has(candidateId)) {
    candidateId = `${baseSlug}_${suffix}`;
    suffix += 1;
  }

  const maxSortOrder = existing.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    0
  );

  const db = getDb();
  const [inserted] = await db
    .insert(chores)
    .values({
      id: candidateId,
      label,
      sortOrder: maxSortOrder + 1,
    })
    .returning({
      id: chores.id,
      label: chores.label,
      sortOrder: chores.sortOrder,
    });

  return { ok: true, chore: inserted };
}

export async function getChoresSummary(
  period: PeriodKey
): Promise<ChoresPayload> {
  const db = getDb();
  const { start, label } = getPeriodBounds(period);

  const [choreList, rows] = await Promise.all([
    getChoresList(),
    start
      ? db
          .select({
            memberId: choreLogs.memberId,
            choreType: choreLogs.choreType,
            total: sql<number>`count(*)::int`,
          })
          .from(choreLogs)
          .where(gte(choreLogs.createdAt, start))
          .groupBy(choreLogs.memberId, choreLogs.choreType)
      : db
          .select({
            memberId: choreLogs.memberId,
            choreType: choreLogs.choreType,
            total: sql<number>`count(*)::int`,
          })
          .from(choreLogs)
          .groupBy(choreLogs.memberId, choreLogs.choreType),
  ]);

  const counts = createEmptyCounts(choreList);
  const validChoreIds = new Set(choreList.map((c) => c.id));

  for (const row of rows) {
    if (isValidMemberId(row.memberId) && validChoreIds.has(row.choreType)) {
      counts[row.memberId][row.choreType] = Number(row.total) || 0;
    }
  }

  return {
    period,
    periodLabel: label,
    chores: choreList,
    counts,
    serverTime: new Date().toISOString(),
  };
}
