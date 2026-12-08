import { Geist, Geist_Mono } from "next/font/google";

import "@/app/globals.css";
import type { Locale } from "@/features/i18n/locale";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

/** The <html> of every page. English and Japanese pages have separate root layouts, so <html lang> is right on the server. */
export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`dark ${geist.variable} ${geistMono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
