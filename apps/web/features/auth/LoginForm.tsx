"use client";

import { useState, type FormEvent } from "react";
import { Button, Field } from "@/ui";
import styles from "./Auth.module.css";

const ERRORS: Record<number, string> = {
  401: "E-posta veya parola hatalı.",
  403: "Bu hesapla giriş yapılamıyor.",
  429: "Çok fazla deneme yaptın. Bir dakika sonra tekrar dene.",
};

export function LoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    const res = await fetch("/api/v1/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
    }).catch(() => null);
    if (res?.ok) {
      window.location.assign("/lobi");
      return;
    }
    setBusy(false);
    setError((res && ERRORS[res.status]) ?? "Sunucuya ulaşılamadı. API'nin çalıştığını kontrol et.");
  };

  return (
    <form className={styles.form} onSubmit={submit} method="post">
      <Field label="E-posta" name="email" type="email" autoComplete="username" required />
      <Field label="Parola" name="password" type="password" autoComplete="current-password" required />
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <Button type="submit" variant="primary" loading={busy}>Giriş yap</Button>
    </form>
  );
}
