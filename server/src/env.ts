import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL é obrigatória')
    .startsWith('postgresql://', 'DATABASE_URL deve ser uma URL do Postgres'),

  CLOUDFLARE_ACCOUNT_ID: z.string().default(''),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().default(''),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().default(''),
  CLOUDFLARE_BUCKET: z.string().default(''),
  CLOUDFLARE_PUBLIC_URL: z.string().default(''),
})

export const env = envSchema.parse(process.env)
