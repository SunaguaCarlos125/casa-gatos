import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { FamilyEventRow, familyEvents } from "@/db/schema";

export interface FamilyEventDTO {
  id: number;
  title: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:MM
  createdAt: string;
}

export function isValidEventDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

export function isValidEventTime(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [h, m] = value.split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function serializeFamilyEvent(row: FamilyEventRow): FamilyEventDTO {
  return {
    id: row.id,
    title: row.title,
    eventDate: row.eventDate,
    eventTime: row.eventTime,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getFamilyEvents(): Promise<FamilyEventDTO[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(familyEvents)
    .orderBy(
      asc(familyEvents.eventDate),
      asc(familyEvents.eventTime),
      asc(familyEvents.id)
    );

  return rows.map(serializeFamilyEvent);
}
