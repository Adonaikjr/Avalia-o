import type { FastifyReply, FastifyRequest } from 'fastify'
import { exportLinksCsv } from '../service/export-links.service'

export async function exportLinksController(
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const result = await exportLinksCsv()
    return reply.status(201).send(result)
  } catch (error) {
    return reply.status(500).send({
      message: error instanceof Error ? error.message : 'Erro ao exportar CSV',
    })
  }
}
