/** Dekoratif çizgi ikonlar (24x24, currentColor). Bağımlılık eklemeden; anlam yanındaki metindedir. */
const PATHS = {
  home: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  check: "M4 12l5 5L20 6",
  users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-3.5 2.7-5 6-5s6 1.5 6 5M16 5a3 3 0 0 1 0 6M17 15c2.4.4 4 2 4 5",
  upload: "M12 16V4M7 9l5-5 5 5M4 17v3h16v-3",
  book: "M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13",
  list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01",
  file: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  star: "M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z",
  gamepad: "M7 8h10a5 5 0 0 1 4 8c-1 1.5-3 1-4-1H7c-1 2-3 2.5-4 1a5 5 0 0 1 4-8M8 10v4M6 12h4M16 11h.01M18 13h.01",
  chart: "M4 20h16M7 17v-5M12 17V7M17 17v-8",
  megaphone: "M4 10v4h4l9 5V5l-9 5zM8 14l1 6h3",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  settings: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8h.01",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
