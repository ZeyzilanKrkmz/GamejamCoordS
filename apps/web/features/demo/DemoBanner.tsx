import { DemoBadge } from "@/ui";
import { hasApi, isDemoMode } from "@/lib/demo-mode";
import styles from "./DemoBanner.module.css";

/** Demo modunda her panel sayfasının başında durur: neyin gerçek, neyin örnek olduğu yazılır. */
export function DemoBanner() {
  if (!isDemoMode()) return null;
  return (
    <aside className={styles.banner} aria-label="Demo modu bilgisi">
      <DemoBadge />
      <span>
        {hasApi() ? "Giriş, etkinlikler ve roller API'den gelir; sekme içerikleri örnektir." : "API bağlı değil; etkinlikler ve içerikler örnektir."}
        {" "}Yaptığın işlemler kaydedilmez.
      </span>
    </aside>
  );
}
