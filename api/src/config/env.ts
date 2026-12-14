/** Variables y secretos del Worker. */
export interface Env {
  // Secretos (GitHub Actions -> wrangler secret)
  NEON_DATABASE_URL: string;
  JWT_SECRET: string;
  RESEND_API_KEY: string;
  GOOGLE_CLIENT_ID: string;
  /** Almacén de archivos de los usuarios (Cloudflare R2). Solo existe si el bucket está creado. */
  FILES?: R2Bucket;
  // Variables públicas (wrangler.jsonc)
  ALLOWED_ORIGINS: string;
  EMAIL_FROM: string;
  SITE_URL: string;
}
