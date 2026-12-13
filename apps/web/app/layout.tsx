import type { ReactNode } from "react";
import { Geist_Mono, Inter } from "next/font/google";
import "@baun/ui-tokens/tokens.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });
const geistMono = Geist_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-geist-mono" });

/** Giriş sekansı görülmüşse ya da hareket azaltma açıksa, ilk boyamadan önce perdeyi gizler. */
const INTRO_SKIP_SCRIPT = `try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("gj-intro-seen"))document.documentElement.dataset.intro="skip"}catch(e){}`;

export const metadata = { title: "BAÜN Game Jam Platformu" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SKIP_SCRIPT }} />
        <a href="#icerik" className="skip-link">Ana içeriğe geç</a>
        {children}
      </body>
    </html>
  );
}
