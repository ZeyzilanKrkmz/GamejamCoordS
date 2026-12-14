import { Doto } from "next/font/google";
import { GlobalTopBar, type TopBarLink } from "@/features/event-shell/GlobalTopBar";
import { HudFrame, IndexCard, IndexCardGrid, SectionBlock, TerminalLink, TerminalList, ThemeVault } from "@/ui";
import { DemoTabs } from "./demo/DemoTabs";
import { IntroStage } from "./IntroStage";
import { Telemetry } from "./Telemetry";
import styles from "./Landing.module.css";

const FLOW = [
  { title: "Kayıt", text: "Kurumsal e-posta ve transkriptle başvur, sonucunu panelden takip et." },
  { title: "Tema", text: "Tema ve kısıtlar açıklanma zamanında yayımlanır." },
  { title: "Geliştirme", text: "Takımınla oyununu yap, görev günlüğünü ve devlogunu tut." },
  { title: "Teslim", text: "Süre dolmadan ZIP sürümünü yükle, tarama sonucunu takip et." },
];

const RULES = [
  "Tema, açıklanma zamanından önce kimseye gösterilmez.",
  "Teslim ancak güvenlik taraması tamamlanınca alınmış sayılır.",
  "Gönderilen teslim sürümleri sonradan değiştirilemez.",
  "Teslim süresi dolduğunda yükleme kapanır.",
  "Oyunlaştırma; kabulü, jüri puanını ve ödemeyi etkilemez.",
];

const NAV: TopBarLink[] = [
  { href: "#demo", label: "Demo", icon: "gamepad" },
  { href: "#akis", label: "Akış", icon: "calendar" },
  { href: "#kurallar", label: "Kurallar", icon: "file" },
  { href: "/giris", label: "Giriş", icon: "users" },
];

function PanelCta() {
  return (
    <div className={styles.ctaGroup}>
      <TerminalLink href="/lobi">Panele giriş yap</TerminalLink>
      <p className={styles.ctaNote}>Panel içerikleri şimdilik demo verisiyle gösterilir.</p>
    </div>
  );
}

/** Başlık için noktalı (dot-matrix) font; OFL lisanslı, derlemede kendi sunucumuza alınır. */
const doto = Doto({ subsets: ["latin", "latin-ext"], variable: "--font-doto" });

export function LandingPage({ themeRevealAt }: { themeRevealAt?: string }) {
  return (
    <IntroStage>
      <div className={styles.navbar}><GlobalTopBar brandHref="/" links={NAV} /></div>
      <main id="icerik" tabIndex={-1} className={styles.main}>
        <header className={styles.hero}>
          <p className={styles.kicker}>SYS.ONLINE // GAME_JAM</p>
          <h1 className={`${styles.h1} ${doto.variable}`}>BAÜN Game Jam Platformu</h1>
          <p className={styles.lead}>Takımını kur, temayı bekle, oyununu teslim et.</p>
          <PanelCta />
        </header>

        <HudFrame><ThemeVault title="Tema kasası" headingId="tema" revealAt={themeRevealAt} /></HudFrame>
        <Telemetry />

        <SectionBlock id="demo" code="SEC_01" title="Platform demosu" runnerStop>
          <p className={styles.lead}>Aşağıdakiler planlanan akışların tıklanabilir önizlemesidir; hiçbir veri kaydedilmez.</p>
          <DemoTabs />
        </SectionBlock>

        <SectionBlock id="akis" code="SEC_02" title="Etkinlik akışı" runnerStop>
          <IndexCardGrid>
            {FLOW.map((step, i) => <IndexCard key={step.title} index={i + 1} title={step.title}>{step.text}</IndexCard>)}
          </IndexCardGrid>
        </SectionBlock>

        <SectionBlock id="kurallar" code="SEC_03" title="Kurallar" runnerStop>
          <HudFrame variant="terminal"><TerminalList command="cat kurallar.txt" items={RULES} /></HudFrame>
        </SectionBlock>

        <SectionBlock code="SEC_04" title="Hazır mısın?" runnerStop>
          <p className={styles.lead}>Başvuru, takım ve teslim işlemleri panelde.</p>
          <PanelCta />
        </SectionBlock>
      </main>
    </IntroStage>
  );
}
