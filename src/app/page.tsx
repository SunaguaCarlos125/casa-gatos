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
import { getFamilyEvents } from "@/lib/events-service";
import { getTodayLaPazISO } from "@/lib/dates";
import { PinGate } from "@/components/PinGate";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const authed = await isAuthenticated();

  if (!authed) {
    return <PinGate />;
  }

  const [cookieStore, initialChores, initialShoppingItems, initialEvents] =
    await Promise.all([
      cookies(),
      getChoresSummary("week"),
      getShoppingItems(),
      getFamilyEvents(),
    ]);

  const rawMember = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
  const initialMember = isValidMemberId(rawMember) ? rawMember : null;

  const rawTheme = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const initialTheme: ThemeMode = isValidTheme(rawTheme) ? rawTheme : "light";

  const todayLaPaz = getTodayLaPazISO();

  return (
    <AppShell
      initialMember={initialMember}
      initialTheme={initialTheme}
      initialChores={initialChores}
      initialShoppingItems={initialShoppingItems}
      initialEvents={initialEvents}
      todayLaPaz={todayLaPaz}
    />
  );
}
