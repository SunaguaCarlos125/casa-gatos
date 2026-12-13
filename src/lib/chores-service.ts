import { gte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { choreLogs } from "@/db/schema";
import {
  CHORES,
  ChoreType,
  MEMBERS,
  MemberId,
  PeriodKey,
  isValidChoreType,
  isValidMemberId,
} from "./constants";
import { getPeriodBounds } from "./dates";

export type ChoreCounts = Record<MemberId, Record<ChoreType, number>>;

export interface ChoresPayload {
  period: PeriodKey;
  periodLabel: string;
  counts: ChoreCounts;
  serverTime: string;
}

export function createEmptyCounts(): ChoreCounts {
  const counts = {} as ChoreCounts;
  for (const m of MEMBERS) {
    counts[m.id] = {} as Record<ChoreType, number>;
    for (const c of CHORES) {
      counts[m.id][c.id] = 0;
    }
  }
  return counts;
}

export async function getChoresSummary(
  period: PeriodKey
): Promise<ChoresPayload> {
  const db = getDb();
  const { start, label } = getPeriodBounds(period);

  const baseQuery = db
    .select({
      memberId: choreLogs.memberId,
      choreType: choreLogs.choreType,
      total: sql<number>`count(*)::int`,
    })
    .from(choreLogs);

  const rows = start
    ? await baseQuery
        .where(gte(choreLogs.createdAt, start))
        .groupBy(choreLogs.memberId, choreLogs.choreType)
    : await baseQuery.groupBy(choreLogs.memberId, choreLogs.choreType);

  const counts = createEmptyCounts();
  for (const row of rows) {
    if (isValidMemberId(row.memberId) && isValidChoreType(row.choreType)) {
      counts[row.memberId][row.choreType] = Number(row.total) || 0;
    }
  }

  return {
    period,
    periodLabel: label,
    counts,
    serverTime: new Date().toISOString(),
  };
}
