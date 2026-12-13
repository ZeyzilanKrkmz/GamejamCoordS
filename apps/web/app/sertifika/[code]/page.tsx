import { CertificateView } from "@/features/archive";
import { verifyCertificate } from "@/features/archive/data";
import { PublicShell } from "@/features/site";
import { StateMessage } from "@/ui";

export const metadata = { title: "Sertifika doğrulama", robots: { index: false } };

export default async function Page(props: PageProps<"/sertifika/[code]">) {
  const { code } = await props.params;
  const r = await verifyCertificate(code);
  return (
    <PublicShell>
      {r.status === "ready" ? <CertificateView result={r.data} /> : (
        <StateMessage kind="error" title="Doğrulama şu anda yapılamadı.">Sertifika geçerli sayılmıyor. Daha sonra tekrar dene.</StateMessage>
      )}
    </PublicShell>
  );
}
