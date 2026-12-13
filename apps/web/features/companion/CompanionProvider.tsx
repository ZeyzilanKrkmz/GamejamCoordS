"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { DinoState } from "./JamDino";

/** Yalnız SUNUCUDA DOĞRULANMIŞ başarı olayları dinozoru tetikler (04 §8, 05 §7). */
export type CompanionEvent = "task_done" | "attendance_ok" | "milestone";

const MESSAGES: Partial<Record<CompanionEvent, string>> = {
  attendance_ok: "Kaydın tamam.",
  milestone: "Takım bir kilometre taşını geçti.",
};
const EVENT_STATE: Record<CompanionEvent, { state: DinoState; ms: number }> = {
  task_done: { state: "jump", ms: 500 },
  attendance_ok: { state: "jump", ms: 500 },
  milestone: { state: "celebrate", ms: 1200 },
};

interface CompanionApi {
  state: DinoState;
  message: string | null;
  walked: boolean;
  markWalked: () => void;
  trigger: (e: CompanionEvent) => void;
  setBaseMood: (m: "idle" | "sleep" | "run") => void;
}

const noop: CompanionApi = { state: "idle", message: null, walked: true, markWalked() {}, trigger() {}, setBaseMood() {} };
const Ctx = createContext<CompanionApi>(noop);

export function CompanionProvider({ children }: { children: ReactNode }) {
  const [base, setBase] = useState<"idle" | "sleep" | "run">("idle");
  const [active, setActive] = useState<{ state: DinoState } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [walked, setWalked] = useState(false);
  const pending = useRef<CompanionEvent | null>(null);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const play = useCallback((e: CompanionEvent) => {
    busy.current = true;
    const { state, ms } = EVENT_STATE[e];
    setActive({ state });
    const msg = MESSAGES[e];
    if (msg) {
      setMessage(msg);
      timers.current.push(window.setTimeout(() => setMessage(null), 4000));
    }
    timers.current.push(window.setTimeout(() => {
      setActive(null);
      busy.current = false;
      const next = pending.current;
      pending.current = null;
      if (next) play(next);
    }, ms));
  }, []);

  /* Kuyruk: meşgulken yalnız en son/öncelikli olay bekler; önemsizler birleşir (kullanıcı oyalanmaz). */
  const trigger = useCallback((e: CompanionEvent) => {
    if (busy.current) { if (pending.current !== "milestone") pending.current = e; return; }
    play(e);
  }, [play]);

  const api = useMemo<CompanionApi>(() => ({
    state: active?.state ?? (walked ? base : "walk"),
    message, walked,
    markWalked: () => setWalked(true),
    trigger,
    setBaseMood: setBase,
  }), [active, base, message, walked, trigger]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCompanion(): CompanionApi { return useContext(Ctx); }

/** Sayfa, boş günlük/arşiv gibi durumlarda tabanı değiştirir (ör. "sleep"). */
export function useCompanionMood(mood: "idle" | "sleep" | "run") {
  const { setBaseMood } = useCompanion();
  useEffect(() => { setBaseMood(mood); return () => setBaseMood("idle"); }, [mood, setBaseMood]);
}
