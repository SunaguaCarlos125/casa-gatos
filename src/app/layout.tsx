import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa de Gatos — Tareas y Compras",
  description:
    "Aplicación familiar minimalista para registrar tareas de la casa y llevar la lista de compras.",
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
  themeColor: "#FAF7F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-[#FAF7F2] text-[#2D2622]">
        <div className="mx-auto min-h-dvh w-full max-w-md">{children}</div>
      </body>
    </html>
  );
}
