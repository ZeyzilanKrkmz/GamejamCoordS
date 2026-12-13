import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { AuditLog, ServiceStatus, UserListConnected } from "@/features/system";
import { loadAudit, loadServices, loadUsers } from "@/features/system/data";
import { StateMessage } from "@/ui";

export const metadata = { title: "Sistem" };

const SECTIONS = [
  { key: "kullanicilar", text: "Kullanıcılar" }, { key: "denetim", text: "Denetim Kaydı" }, { key: "servis", text: "Servis Durumu" },
] as const;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

/**
 * Sistem yönetimi. ROL/YETKİ BURADA ÇÖZÜLMEZ: oturum ve `system_admin` yetkisi sunucuda (API) doğrulanır; yetkisiz
 * isteğe API 403 döner ve bu sayfa yetki yok durumunu gösterir. Etkinlik temasından bağımsız kabuk.
 */
export default async function Page(props: PageProps<"/sistem">) {
  const sp = await props.searchParams;
  const sec = SECTIONS.find((s) => s.key === first(sp.bolum))?.key ?? "kullanicilar";
  const nav = SECTIONS.map((s) => ({ href: `/sistem?bolum=${s.key}`, text: s.text, current: s.key === sec }));
  const err = <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi.">Diğer alanları kullanmaya devam edebilirsin. Tekrar dene.</StateMessage>;

  let body;
  if (sec === "kullanicilar") { const r = await loadUsers(); body = r.status === "ready" ? <UserListConnected users={r.data} /> : err; }
  else if (sec === "denetim") {
    const filters = { kisi: first(sp.kisi), etkinlik: first(sp.etkinlik), eylem: first(sp.eylem), kaynak: first(sp.kaynak), kod: first(sp.kod) };
    const page = Math.max(parseInt(first(sp.sayfa) ?? "1", 10) || 1, 1);
    const r = await loadAudit(filters, page);
    body = r.status === "ready" ? <AuditLog data={r.data} filters={filters} /> : err;
  } else { const r = await loadServices(); body = r.status === "ready" ? <ServiceStatus items={r.data} /> : err; }

  return (
    <PublicShell label="BAÜN Game Jam · Sistem" nav={nav}>
      <PageHeader title={SECTIONS.find((s) => s.key === sec)!.text} />
      {body}
    </PublicShell>
  );
}
