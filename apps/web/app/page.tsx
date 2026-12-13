import { LandingPage } from "@/features/landing";

export default function Home() {
  // Yalnız görsel geri sayım için; tema metni burada hiçbir zaman okunmaz.
  return <LandingPage themeRevealAt={process.env.THEME_REVEAL_AT || undefined} />;
}
