import { APP_TIMEZONE, PeriodKey } from "./constants";

const WEEKDAY_MAP: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

const SHORT_MONTHS_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function getLaPazParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  });
  const parts = formatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const weekdayIndex = WEEKDAY_MAP[weekdayStr] ?? 0; // 0 = lunes, 6 = domingo

  return { year, month, day, weekdayIndex };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Devuelve la fecha UTC de inicio para el período solicitado en America/La_Paz (UTC-4).
 * - "week": lunes 00:00:00 de la semana actual (lunes a domingo)
 * - "month": día 1 del mes actual a las 00:00:00
 * - "all": null (sin filtro)
 */
export function getPeriodBounds(
  period: PeriodKey,
  now: Date = new Date()
): { start: Date | null; label: string } {
  if (period === "all") {
    return { start: null, label: "Todo el historial" };
  }

  const { year, month, day, weekdayIndex } = getLaPazParts(now);

  if (period === "month") {
    const start = new Date(`${year}-${pad2(month)}-01T00:00:00-04:00`);
    const monthName = new Intl.DateTimeFormat("es-BO", {
      timeZone: APP_TIMEZONE,
      month: "long",
      year: "numeric",
    }).format(now);
    const capitalized = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    return { start, label: capitalized };
  }

  // "week": lunes a domingo en America/La_Paz
  const utcDay = new Date(Date.UTC(year, month - 1, day));
  const mondayUtc = new Date(utcDay.getTime() - weekdayIndex * 86_400_000);
  const sundayUtc = new Date(mondayUtc.getTime() + 6 * 86_400_000);

  const monY = mondayUtc.getUTCFullYear();
  const monM = mondayUtc.getUTCMonth() + 1;
  const monD = mondayUtc.getUTCDate();

  const sunM = sundayUtc.getUTCMonth() + 1;
  const sunD = sundayUtc.getUTCDate();

  const start = new Date(`${monY}-${pad2(monM)}-${pad2(monD)}T00:00:00-04:00`);
  const label = `Lun ${monD} ${SHORT_MONTHS_ES[monM - 1]} – Dom ${sunD} ${SHORT_MONTHS_ES[sunM - 1]}`;

  return { start, label };
}

export function formatShortDateTimeLaPaz(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("es-BO", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Devuelve la fecha actual en America/La_Paz en formato YYYY-MM-DD.
 */
export function getTodayLaPazISO(now: Date = new Date()): string {
  const { year, month, day } = getLaPazParts(now);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

const SHORT_WEEKDAYS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/**
 * Formatea una fecha YYYY-MM-DD como "Dom 13 dic" (o "Dom 13 dic 2027" si es otro año).
 */
export function formatEventDateEs(
  dateStr: string,
  referenceYear?: number
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const utc = new Date(Date.UTC(y, m - 1, d));
  const wd = SHORT_WEEKDAYS_ES[utc.getUTCDay()] ?? "";
  const monthLabel = SHORT_MONTHS_ES[m - 1] ?? "";
  if (referenceYear && y !== referenceYear) {
    return `${wd} ${d} ${monthLabel} ${y}`;
  }
  return `${wd} ${d} ${monthLabel}`;
}
