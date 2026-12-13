export type MemberId = "carlos" | "kevin" | "miauma";

export type ChoreType = string;

export type PeriodKey = "week" | "month" | "all";

export type ThemeMode = "light" | "dark";

export const THEME_COOKIE_NAME = "gatos_theme";

export interface MemberInfo {
  id: MemberId;
  name: string;
  color: string;
  darkColor: string;
  softBg: string;
  darkSoftBg: string;
  border: string;
  darkBorder: string;
  text: string;
  darkText: string;
  catVariant: "tabby" | "tuxedo" | "calico";
}

export const MEMBERS: readonly MemberInfo[] = [
  {
    id: "carlos",
    name: "Carlos",
    color: "#4F7A65", // Verde salvia suave
    darkColor: "#74B092",
    softBg: "#EFF6F2",
    darkSoftBg: "#1F2E27",
    border: "#C3DACA",
    darkBorder: "#375446",
    text: "#355847",
    darkText: "#A4D4BC",
    catVariant: "tabby",
  },
  {
    id: "kevin",
    name: "Kevin",
    color: "#C44D4D", // Rojo terracota suave
    darkColor: "#E07575",
    softBg: "#FDF1F1",
    darkSoftBg: "#332020",
    border: "#EBC5C5",
    darkBorder: "#613636",
    text: "#8F2F2F",
    darkText: "#F2A7A7",
    catVariant: "tuxedo",
  },
  {
    id: "miauma",
    name: "Miauma",
    color: "#7C6494", // Morado lavanda suave
    darkColor: "#A78CC4",
    softBg: "#F5F1F9",
    darkSoftBg: "#2A2233",
    border: "#D5C8E3",
    darkBorder: "#4F4061",
    text: "#56426B",
    darkText: "#D1BFE6",
    catVariant: "calico",
  },
] as const;

export const MEMBER_MAP: Record<MemberId, MemberInfo> = {
  carlos: MEMBERS[0],
  kevin: MEMBERS[1],
  miauma: MEMBERS[2],
};

export interface ChoreInfo {
  id: string;
  label: string;
  sortOrder: number;
}

export const DEFAULT_CHORES: readonly ChoreInfo[] = [
  { id: "comprar_comida", label: "Ir a comprar comida", sortOrder: 1 },
  { id: "ir_tienda", label: "Ir a la tienda", sortOrder: 2 },
  { id: "lavar_platos", label: "Lavar los platos", sortOrder: 3 },
  { id: "traer_compras", label: "Ayudar a traer las compras", sortOrder: 4 },
  { id: "limpiar_casa", label: "Limpiar la casa", sortOrder: 5 },
] as const;

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  week: "Esta semana",
  month: "Este mes",
  all: "Total",
};

export const APP_TIMEZONE = "America/La_Paz";

export function isValidMemberId(value: unknown): value is MemberId {
  return value === "carlos" || value === "kevin" || value === "miauma";
}

export function isValidPeriod(value: unknown): value is PeriodKey {
  return value === "week" || value === "month" || value === "all";
}

export function isValidTheme(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function getMemberPalette(member: MemberInfo, theme: ThemeMode) {
  if (theme === "dark") {
    return {
      color: member.darkColor,
      softBg: member.darkSoftBg,
      border: member.darkBorder,
      text: member.darkText,
    };
  }
  return {
    color: member.color,
    softBg: member.softBg,
    border: member.border,
    text: member.text,
  };
}

export function formatPriceBs(price: string | null): string | null {
  if (!price) return null;
  const num = Number(price);
  if (!Number.isFinite(num)) return null;
  return `Bs ${num.toFixed(2)}`;
}
