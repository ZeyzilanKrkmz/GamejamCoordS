"use client";

import { useState } from "react";
import { Button } from "@/ui";
import styles from "./Auth.module.css";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const signOut = async () => {
    setBusy(true);
    setFailed(false);
    const res = await fetch("/api/v1/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
    if (res?.ok) window.location.assign("/giris");
    else {
      setBusy(false);
      setFailed(true);
    }
  };

  return (
    <div className={styles.signOut}>
      {failed && <span role="alert">Çıkış yapılamadı. Tekrar dene.</span>}
      <Button variant="tertiary" loading={busy} onClick={signOut}>Çıkış yap</Button>
    </div>
  );
}
