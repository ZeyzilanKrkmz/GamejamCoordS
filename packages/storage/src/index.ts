import { GetObjectCommand, PutObjectCommand, DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/** Bucket herkese kapalıdır; erişim yalnızca kısa ömürlü imzalı URL ile verilir ve URL asla kalıcılaştırılmaz. */
export interface ObjectStore {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  presignGet(key: string, expiresSeconds: number, downloadName?: string): Promise<string>;
}

export interface S3Config { endpoint?: string; region?: string; bucket: string; accessKeyId: string; secretAccessKey: string; forcePathStyle?: boolean }

export class S3Store implements ObjectStore {
  private readonly s3: S3Client;
  constructor(private readonly cfg: S3Config) {
    this.s3 = new S3Client({ endpoint: cfg.endpoint, region: cfg.region ?? "us-east-1", forcePathStyle: cfg.forcePathStyle ?? true, credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey } });
  }
  async put(key: string, body: Buffer, contentType: string) {
    await this.s3.send(new PutObjectCommand({ Bucket: this.cfg.bucket, Key: key, Body: body, ContentType: contentType, ContentDisposition: "attachment" }));
  }
  async get(key: string) {
    const r = await this.s3.send(new GetObjectCommand({ Bucket: this.cfg.bucket, Key: key }));
    return Buffer.from(await r.Body!.transformToByteArray());
  }
  async delete(key: string) { await this.s3.send(new DeleteObjectCommand({ Bucket: this.cfg.bucket, Key: key })); }
  presignGet(key: string, expiresSeconds: number, downloadName?: string) {
    return getSignedUrl(this.s3, new GetObjectCommand({
      Bucket: this.cfg.bucket, Key: key,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(downloadName ?? "dosya")}`,
    }), { expiresIn: expiresSeconds });
  }
}

export class MemoryStore implements ObjectStore {
  readonly objects = new Map<string, { body: Buffer; contentType: string }>();
  async put(key: string, body: Buffer, contentType: string) { this.objects.set(key, { body, contentType }); }
  async get(key: string) { const o = this.objects.get(key); if (!o) throw new Error("NoSuchKey"); return o.body; }
  async delete(key: string) { this.objects.delete(key); }
  async presignGet(key: string, expiresSeconds: number) { return `memory://${key}?expires=${expiresSeconds}`; }
}

export function s3FromEnv(env: NodeJS.ProcessEnv = process.env): S3Store {
  return new S3Store({
    endpoint: env.S3_ENDPOINT, bucket: env.S3_BUCKET ?? "baun-private", region: env.S3_REGION,
    accessKeyId: env.S3_ACCESS_KEY ?? "baun", secretAccessKey: env.S3_SECRET_KEY ?? "baun-dev-secret",
  });
}

export type DetectedType = { ext: "pdf" | "jpg" | "png"; mime: string };
/** İçerik imzasına (magic byte) bakar; istemcinin bildirdiği tür/uzantı güvenilmez. */
export function detectFileType(buf: Buffer): DetectedType | null {
  if (buf.length >= 5 && buf.subarray(0, 5).toString("latin1") === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  return null;
}

/** Görüntüleme adı: yol bileşenleri ve kontrol karakterleri atılır; depolama anahtarına hiç girmez. */
export function safeDisplayName(name: string): string {
  const base = name.split(String.fromCharCode(92)).join("/").split("/").pop() ?? "";
  // eslint-disable-next-line no-control-regex
  const clean = base.replace(/[\u0000-\u001f\u007f"<>|:*?]/g, "").trim().slice(0, 120);
  return clean || "transkript";
}
