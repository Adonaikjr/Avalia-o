import { randomUUID } from 'node:crypto'
import { PassThrough } from 'node:stream'
import { Upload } from '@aws-sdk/lib-storage'
import { stringify } from 'csv-stringify'
import { pg } from '../db'
import { env } from '../env'
import { isR2Configured, r2 } from '../storage/r2'

export async function exportLinksCsv() {
  if (!isR2Configured()) {
    throw new Error(
      'Cloudflare R2 não configurado: preencha as variáveis CLOUDFLARE_* no .env',
    )
  }

  const fileName = `links-${randomUUID()}.csv`

  // Cursor: busca em lotes de 100 sem carregar a tabela inteira em memória
  const cursor = pg`
    SELECT origin_url, short_url, access_count, created_at
    FROM links
    ORDER BY created_at DESC
  `.cursor(100)

  const csvStream = stringify({
    delimiter: ',',
    header: true,
    cast: {
      date: (value) => value.toISOString(),
    },
    columns: [
      { key: 'origin_url', header: 'URL original' },
      { key: 'short_url', header: 'URL encurtada' },
      { key: 'access_count', header: 'Acessos' },
      { key: 'created_at', header: 'Criado em' },
    ],
  })

  const uploadStream = new PassThrough()
  csvStream.pipe(uploadStream)

  const upload = new Upload({
    client: r2,
    params: {
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: fileName,
      Body: uploadStream,
      ContentType: 'text/csv',
    },
  })

  const writeRows = (async () => {
    for await (const rows of cursor) {
      for (const row of rows) {
        csvStream.write(row)
      }
    }
    csvStream.end()
  })()

  await Promise.all([writeRows, upload.done()])

  return {
    reportUrl: `${env.CLOUDFLARE_PUBLIC_URL.replace(/\/$/, '')}/${fileName}`,
  }
}
