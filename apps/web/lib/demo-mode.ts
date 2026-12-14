/** Yalnız sunucuda okunur. Varsayılan kapalı: API'si olmayan içerikler uydurulmaz. */
export const isDemoMode = (): boolean => process.env.DEMO_MODE === "true";
export const hasApi = (): boolean => Boolean(process.env.API_URL);
/** API'siz demo (ör. Vercel tanıtımı): eylemler hiçbir şey kaydetmeden başarılı görünür. API varken ASLA true olmaz. */
export const isOfflineDemo = (): boolean => isDemoMode() && !hasApi();
