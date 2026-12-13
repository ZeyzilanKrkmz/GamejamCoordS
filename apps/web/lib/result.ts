/** Veri yükleyicilerinin ortak sonucu. Backend bağlanana kadar yükleyiciler "unavailable" döner (veri uydurulmaz). */
export type Result<T> = { status: "ready"; data: T } | { status: "unavailable" };
export const unavailable = <T,>(): Result<T> => ({ status: "unavailable" });
