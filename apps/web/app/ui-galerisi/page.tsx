import { notFound } from "next/navigation";
import { Gallery } from "./Gallery";

export const metadata = { title: "UI Galerisi (yalnız geliştirme)" };

/** Üretimde 404. Yalnız geliştirme sırasında primitive durumlarını görmek içindir. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
