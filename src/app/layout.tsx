import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Segundo Cerebro · Diseño Web Moderno",
  description: "Matriz de intersección, explorador conceptual y prompts sobre arquitectura de información, UI, frontend, microinteracciones y CRO.",
};

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
