import type { ReactNode } from "react";
import "@baun/ui-tokens/tokens.css";
import "./globals.css";

export const metadata = { title: "BAÜN Game Jam Platformu" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <a href="#icerik" className="skip-link">Ana içeriğe geç</a>
        {children}
      </body>
    </html>
  );
}
