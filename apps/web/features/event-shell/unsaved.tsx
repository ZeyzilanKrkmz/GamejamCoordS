"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

interface UnsavedApi { setDirty: (id: string, dirty: boolean) => void; isDirty: () => boolean }
const Ctx = createContext<UnsavedApi | null>(null);

/** Kaydedilmemiş form sinyali: formlar kaydeder, bağlam değiştirici (ve gerekirse sekmeler) okur. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const ids = useRef(new Set<string>());
  const api = useMemo<UnsavedApi>(() => ({
    setDirty: (id, dirty) => { if (dirty) ids.current.add(id); else ids.current.delete(id); },
    isDirty: () => ids.current.size > 0,
  }), []);

  /* Sekme kapatma/yenileme için tarayıcı uyarısı. */
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (api.isDirty()) { e.preventDefault(); } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [api]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useUnsavedGuard(): UnsavedApi {
  const api = useContext(Ctx);
  if (!api) throw new Error("UnsavedChangesProvider gerekli");
  return api;
}

/** Form tarafı: dirty değiştikçe bildirir, unmount'ta temizler. */
export function useRegisterUnsaved(id: string, dirty: boolean) {
  const api = useContext(Ctx);
  const [, force] = useState(0);
  useEffect(() => {
    api?.setDirty(id, dirty);
    force((n) => n + 1);
    return () => api?.setDirty(id, false);
  }, [api, id, dirty]);
}
