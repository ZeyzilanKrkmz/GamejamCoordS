import { ButtonLink, ThemeVault } from "@/ui";
import { IntroStage } from "./IntroStage";
import styles from "./Landing.module.css";

const FLOW = [
  { title: "Kayıt", text: "Başvurunu gönder, sonucunu panelden takip et." },
  { title: "Tema", text: "Tema ve kısıtlar açıklanma zamanında yayımlanır." },
  { title: "Geliştirme", text: "Takımınla oyununu yap, görev günlüğünü tut." },
  { title: "Teslim", text: "Süre dolmadan oyununu yükle." },
];

const RULES = [
  "Tema, açıklanma zamanından önce kimseye gösterilmez.",
  "Teslim ancak güvenlik taraması tamamlanınca alınmış sayılır.",
  "Gönderilen teslim sürümleri sonradan değiştirilemez.",
  "Teslim süresi dolduğunda yükleme kapanır.",
];

export function LandingPage({ themeRevealAt }: { themeRevealAt?: string }) {
  return (
    <IntroStage>
      <main id="icerik" tabIndex={-1} className={styles.main}>
        <header className={styles.hero}>
          <p className={styles.kicker}>SYS.ONLINE // GAME_JAM</p>
          <h1 className={styles.h1}>BAÜN Game Jam Platformu</h1>
          <p className={styles.lead}>Takımını kur, temayı bekle, oyununu teslim et.</p>
          <ButtonLink href="/lobi" variant="primary">Panele giriş</ButtonLink>
        </header>

        <ThemeVault title="Tema kasası" headingId="tema" revealAt={themeRevealAt} />

        <div className={styles.block}>
          <h2 className={styles.h2} data-runner-stop>Etkinlik akışı</h2>
          <ol className={styles.flow}>
            {FLOW.map((step) => (
              <li key={step.title} className={styles.step}>
                <h3 className={styles.h3}>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.block}>
          <h2 className={styles.h2} data-runner-stop>Kurallar</h2>
          <ul className={styles.rules}>
            {RULES.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </div>

        <div className={styles.block}>
          <h2 className={styles.h2} data-runner-stop>Hazır mısın?</h2>
          <p className={styles.lead}>Başvuru, takım ve teslim işlemleri panelde.</p>
          <ButtonLink href="/lobi" variant="primary">Panele giriş</ButtonLink>
        </div>
      </main>
    </IntroStage>
  );
}
