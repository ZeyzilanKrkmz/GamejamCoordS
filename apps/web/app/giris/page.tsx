import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/LoginForm";
import styles from "@/features/auth/Auth.module.css";
import { HudFrame, SectionBlock } from "@/ui";
import { hasApi } from "@/lib/demo-mode";

export const metadata = { title: "Giriş" };

export default function Page() {
  // API yokken oturum da yoktur; demo lobisine geç.
  if (!hasApi()) redirect("/lobi");
  return (
    <main id="icerik" tabIndex={-1} className={styles.page}>
      <div className={styles.panel}>
        <SectionBlock code="AUTH" title="Giriş yap">
          <HudFrame><LoginForm /></HudFrame>
        </SectionBlock>
      </div>
    </main>
  );
}
