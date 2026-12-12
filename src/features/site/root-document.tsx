import { Geist, Geist_Mono } from "next/font/google";

import "@/app/globals.css";
import type { Locale } from "@/features/i18n/locale";

import { PHONE_ZOOM_SCRIPT } from "./phone-zoom";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

/** The <html> of every page. English and Japanese pages have separate root layouts, so <html lang> is right on the server. */
export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`dark ${geist.variable} ${geistMono.variable}`}>
      <body className="antialiased">
        {/* First in the body: the head, with Next's viewport tag, is all there, and nothing is laid out yet. */}
        <script dangerouslySetInnerHTML={{ __html: PHONE_ZOOM_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
