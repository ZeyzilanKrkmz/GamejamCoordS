"use client";

import { useState } from "react";
import {
  Button, IconButton, Field, StatusBadge, Skeleton, StateMessage,
  Dialog, Tooltip, TooltipProvider, Toast, ToastProvider, ToastViewport,
} from "@/ui";
import type { BadgeTone } from "@/ui";
import styles from "./Gallery.module.css";

const TONES: Array<[BadgeTone, string]> = [
  ["neutral", "Taslak"], ["info", "Tarama bekliyor"], ["success", "Final"],
  ["warning", "Yedek"], ["danger", "Reddedildi"], ["locked", "Kilitli"], ["archived", "Arşiv"],
];

export function Gallery() {
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState(false);
  const [toastDanger, setToastDanger] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const showError = name.trim().length === 0;

  return (
    <TooltipProvider>
      <ToastProvider swipeDirection="right">
        <main className={styles.page}>
          <h1>UI Galerisi</h1>
          <p className={styles.muted}>Yalnız geliştirme. Üretimde 404 döner.</p>

          <section className={styles.section}>
            <h2>Button</h2>
            <div className={styles.row}>
              <Button variant="primary">Yoklamaya katıl</Button>
              <Button>Taslak kaydet</Button>
              <Button variant="tertiary">Tümünü gör</Button>
              <Button variant="danger">Kullanıcıyı pasifleştir</Button>
              <Button variant="primary" disabled aria-describedby="why">Yoklama kapalı</Button>
              <Button
                variant="primary"
                loading={loading}
                onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}
              >
                {loading ? "Doğrulanıyor…" : "Gönder"}
              </Button>
              <Tooltip content="Bildirimler">
                <IconButton aria-label="Bildirimler">🔔</IconButton>
              </Tooltip>
            </div>
            <p id="why" className={styles.muted}>Şu anda katılabileceğin aktif bir oturum yok.</p>
          </section>

          <section className={styles.section}>
            <h2>Field</h2>
            <Field label="Devlog başlığı" required help="Kısa ve açıklayıcı yaz."
              value={name} onChange={(e) => setName(e.target.value)}
              error={showError ? "Başlık boş bırakılamaz. Bir başlık yaz." : undefined} />
            <Field label="Not" multiline help="İsteğe bağlı." rows={3} />
          </section>

          <section className={styles.section}>
            <h2>StatusBadge</h2>
            <div className={styles.row}>
              {TONES.map(([tone, text]) => <StatusBadge key={tone} tone={tone}>{text}</StatusBadge>)}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Skeleton</h2>
            <div className={styles.stack}>
              <Skeleton height={24} width="40%" />
              <Skeleton height={64} />
            </div>
          </section>

          <section className={styles.section}>
            <h2>StateMessage</h2>
            <div className={styles.stack}>
              <StateMessage kind="empty" title="Bugün için açık görevin yok.">
                Yeni görev geldiğinde burada göreceksin.
              </StateMessage>
              <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi." correlationId="c0ffee-1234"
                action={<Button>Tekrar dene</Button>}>
                Diğer alanları kullanmaya devam edebilirsin.
              </StateMessage>
              <StateMessage kind="permission" title="Bu etkinliğe erişimin artık yok."
                action={<Button variant="tertiary">Tüm etkinliklere dön</Button>} />
              <StateMessage kind="readonly" title="Bu etkinlik arşivlendi.">
                Kayıtları salt okunur olarak inceleyebilirsin.
              </StateMessage>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Dialog / Drawer / Toast</h2>
            <div className={styles.row}>
              <Button onClick={() => setDialog(true)}>Dialog aç</Button>
              <Button onClick={() => setDrawer(true)}>Drawer aç</Button>
              <Button onClick={() => setToast(true)}>Başarı toast</Button>
              <Button onClick={() => setToastDanger(true)}>Hata toast</Button>
            </div>
          </section>

          <Dialog open={dialog} onOpenChange={setDialog} title="Katılım onayı"
            description="Kodu sunucuda kontrol edeceğiz.">
            <Field label="Oturum kodu" required />
            <div className={styles.row}><Button variant="primary" onClick={() => setDialog(false)}>Gönder</Button></div>
          </Dialog>
          <Dialog open={drawer} onOpenChange={setDrawer} variant="drawer" title="Etkinlik ve rol">
            <p>Mobilde alttan, 768px ve üzerinde sağdan açılır.</p>
          </Dialog>

          <Toast open={toast} onOpenChange={setToast} tone="success" title="Taslak kaydedildi." />
          <Toast open={toastDanger} onOpenChange={setToastDanger} tone="danger" title="İşlem tamamlanmadı.">
            Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.
          </Toast>
          <ToastViewport />
        </main>
      </ToastProvider>
    </TooltipProvider>
  );
}
