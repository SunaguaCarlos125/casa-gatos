import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { isValidTheme, THEME_COOKIE_NAME, ThemeMode } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa de Gatos — Tareas y Compras",
  description:
    "Aplicación familiar minimalista para registrar tareas de la casa y llevar la lista de compras.",
  icons: {
    icon: [
      { url: "/icon.svg?v=2", type: "image/svg+xml" },
      { url: "/icon?v=2", sizes: "192x192", type: "image/png" },
      { url: "/icon-512?v=2", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon?v=2", sizes: "180x180", type: "image/png" }],
    shortcut: "/icon?v=2",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Casa de Gatos",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#181513" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const rawTheme = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const initialTheme: ThemeMode = isValidTheme(rawTheme) ? rawTheme : "light";

  return (
    <html lang="es" data-theme={initialTheme}>
      <body className="min-h-dvh bg-[var(--bg-cream)] text-[var(--ink)]">
        <div className="mx-auto min-h-dvh w-full max-w-md">{children}</div>
      </body>
    </html>
  );
}
