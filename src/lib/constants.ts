export type MemberId = "carlos" | "kevin" | "miauma";

export type ChoreType =
  | "comprar_comida"
  | "ir_tienda"
  | "lavar_platos"
  | "traer_compras"
  | "limpiar_casa";

export type PeriodKey = "week" | "month" | "all";

export interface MemberInfo {
  id: MemberId;
  name: string;
  color: string;
  softBg: string;
  border: string;
  text: string;
  catVariant: "tabby" | "tuxedo" | "calico";
}

export const MEMBERS: readonly MemberInfo[] = [
  {
    id: "carlos",
    name: "Carlos",
    color: "#C26D4A", // Terracota cálido
    softBg: "#FDF2EC",
    border: "#EAC7B6",
    text: "#8F472A",
    catVariant: "tabby",
  },
  {
    id: "kevin",
    name: "Kevin",
    color: "#4F7A65", // Verde salvia
    softBg: "#EFF6F2",
    border: "#C3DACA",
    text: "#355847",
    catVariant: "tuxedo",
  },
  {
    id: "miauma",
    name: "Miauma",
    color: "#7C6494", // Lavanda ciruela suave
    softBg: "#F5F1F9",
    border: "#D5C8E3",
    text: "#56426B",
    catVariant: "calico",
  },
] as const;

export const MEMBER_MAP: Record<MemberId, MemberInfo> = {
  carlos: MEMBERS[0],
  kevin: MEMBERS[1],
  miauma: MEMBERS[2],
};

export interface ChoreInfo {
  id: ChoreType;
  label: string;
  shortLabel: string;
}

export const CHORES: readonly ChoreInfo[] = [
  {
    id: "comprar_comida",
    label: "Ir a comprar comida",
    shortLabel: "Comprar comida",
  },
  {
    id: "ir_tienda",
    label: "Ir a la tienda",
    shortLabel: "Ir a la tienda",
  },
  {
    id: "lavar_platos",
    label: "Lavar los platos",
    shortLabel: "Lavar platos",
  },
  {
    id: "traer_compras",
    label: "Ayudar a traer las compras",
    shortLabel: "Traer compras",
  },
  {
    id: "limpiar_casa",
    label: "Limpiar la casa",
    shortLabel: "Limpiar casa",
  },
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

export function isValidChoreType(value: unknown): value is ChoreType {
  return (
    value === "comprar_comida" ||
    value === "ir_tienda" ||
    value === "lavar_platos" ||
    value === "traer_compras" ||
    value === "limpiar_casa"
  );
}

export function isValidPeriod(value: unknown): value is PeriodKey {
  return value === "week" || value === "month" || value === "all";
}
