import type { ZodType } from "zod";
/** Zod şemasıyla ayrıştır; hata ApiExceptionFilter'da 400'e çevrilir. */
export const parse = <T>(schema: ZodType<T>, value: unknown): T => schema.parse(value);
