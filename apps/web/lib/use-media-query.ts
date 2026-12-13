"use client";

import { useSyncExternalStore } from "react";

/** SSR'de false (mobil-önce); hidrasyon sonrası gerçek değere geçer. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
