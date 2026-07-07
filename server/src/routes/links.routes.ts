import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import {
  accessLinkByShortUrlController,
  accessLinkController,
  createLinkController,
  deleteLinkController,
  getLinkByIdController,
  listLinksController,
  redirectByShortUrlController,
  updateLinkController,
} from '../controller/links.controller'
import { exportLinksController } from '../controller/export-links.controller'

const linkParamsSchema = z.object({
  id: z.string().min(1),
})

const originUrlSchema = z.url({
  protocol: /^https?$/,
  error: 'URL inválida',
})
const shortUrlSchema = z
  .string()
  .min(1, 'Alias é obrigatório')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Apenas letras, números, hífen e underscore')

export async function linksRoutes(app: FastifyInstance) {
  const router = app.withTypeProvider<ZodTypeProvider>()

  // Redirect canônico: GET http://<api>/<alias> -> 302 para a URL original
  router.get(
    '/:shortUrl',
    { schema: { params: z.object({ shortUrl: shortUrlSchema }) } },
    redirectByShortUrlController,
  )

  router.get('/links', listLinksController)

  router.post('/links/exports', exportLinksController)

  router.get(
    '/links/:id',
    { schema: { params: linkParamsSchema } },
    getLinkByIdController,
  )

  router.post(
    '/links',
    {
      schema: {
        body: z.object({
          originUrl: originUrlSchema,
          shortUrl: shortUrlSchema,
        }),
      },
    },
    createLinkController,
  )

  router.put(
    '/links/:id',
    {
      schema: {
        params: linkParamsSchema,
        body: z
          .object({
            originUrl: originUrlSchema.optional(),
            shortUrl: shortUrlSchema.optional(),
          })
          .refine(
            (data) => data.originUrl !== undefined || data.shortUrl !== undefined,
            'Informe ao menos um campo para atualizar',
          ),
      },
    },
    updateLinkController,
  )

  router.patch(
    '/links/:id/access',
    { schema: { params: linkParamsSchema } },
    accessLinkController,
  )

  router.patch(
    '/links/short/:shortUrl/access',
    { schema: { params: z.object({ shortUrl: shortUrlSchema }) } },
    accessLinkByShortUrlController,
  )

  router.delete(
    '/links/:id',
    { schema: { params: linkParamsSchema } },
    deleteLinkController,
  )
}
