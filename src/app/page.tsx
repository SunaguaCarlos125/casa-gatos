import { cookies } from "next/headers";
import { isAuthenticated, MEMBER_COOKIE_NAME } from "@/lib/auth";
import {
  THEME_COOKIE_NAME,
  ThemeMode,
  isValidMemberId,
  isValidTheme,
} from "@/lib/constants";
import { getChoresSummary } from "@/lib/chores-service";
import { getShoppingItems } from "@/lib/shopping-service";
import { PinGate } from "@/components/PinGate";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const authed = await isAuthenticated();

  if (!authed) {
    return <PinGate />;
  }

  const [cookieStore, initialChores, initialShoppingItems] = await Promise.all([
    cookies(),
    getChoresSummary("week"),
    getShoppingItems(),
  ]);

  const rawMember = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
  const initialMember = isValidMemberId(rawMember) ? rawMember : null;

  const rawTheme = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const initialTheme: ThemeMode = isValidTheme(rawTheme) ? rawTheme : "light";

  return (
    <AppShell
      initialMember={initialMember}
      initialTheme={initialTheme}
      initialChores={initialChores}
      initialShoppingItems={initialShoppingItems}
    />
  );
}
