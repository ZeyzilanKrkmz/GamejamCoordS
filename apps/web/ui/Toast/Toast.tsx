"use client";

import * as RadixToast from "@radix-ui/react-toast";
import type { ReactNode } from "react";
import styles from "./Toast.module.css";

export const ToastProvider = RadixToast.Provider;

interface ToastProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children?: ReactNode;
  /** Hata toast'lari daha uzun kalir; kritik sonuc yine sayfada kalici gosterilmelidir. */
  tone?: "success" | "danger" | "info";
}

/** Toast kritik sonucun tek kaydi degildir (05 §12). Mesaj adlandirilmis eylem olmali: "Taslak kaydedildi." */
export function Toast({ open, onOpenChange, title, children, tone = "info" }: ToastProps) {
  return (
    <RadixToast.Root
      open={open}
      onOpenChange={onOpenChange}
      duration={tone === "danger" ? 10000 : 5000}
      className={`${styles.toast} ${styles[tone]}`}
    >
      <RadixToast.Title className={styles.title}>{title}</RadixToast.Title>
      {children && <RadixToast.Description className={styles.desc}>{children}</RadixToast.Description>}
      <RadixToast.Close className={styles.close} aria-label="Bildirimi kapat">×</RadixToast.Close>
    </RadixToast.Root>
  );
}

export function ToastViewport() {
  return <RadixToast.Viewport className={styles.viewport} label="Bildirimler ({hotkey})" />;
}
