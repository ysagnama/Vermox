import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vermox — Épargne progressive",
  description: "Suivez vos challenges d'épargne progressivement.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
