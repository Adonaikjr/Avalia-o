import type { FastifyReply, FastifyRequest } from 'fastify'
import {
  accessLink,
  accessLinkByShortUrl,
  createLink,
  deleteLink,
  getLinkById,
  listLinks,
  updateLink,
} from '../service/links.service'

type LinkBody = {
  originUrl: string
  shortUrl: string
}

type LinkParams = {
  id: string
}

export async function listLinksController(
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  const result = await listLinks()
  return reply.send(result)
}

export async function getLinkByIdController(
  request: FastifyRequest<{ Params: LinkParams }>,
  reply: FastifyReply,
) {
  try {
    const link = await getLinkById(request.params.id)
    return reply.send(link)
  } catch (error) {
    return reply.status(404).send({
      message: error instanceof Error ? error.message : 'Erro ao buscar link',
    })
  }
}

export async function createLinkController(
  request: FastifyRequest<{ Body: LinkBody }>,
  reply: FastifyReply,
) {
  try {
    const link = await createLink(request.body)
    return reply.status(201).send(link)
  } catch (error) {
    return reply.status(409).send({
      message: error instanceof Error ? error.message : 'Erro ao criar link',
    })
  }
}

export async function updateLinkController(
  request: FastifyRequest<{ Params: LinkParams; Body: Partial<LinkBody> }>,
  reply: FastifyReply,
) {
  try {
    const link = await updateLink(request.params.id, request.body)
    return reply.send(link)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao atualizar link'
    return reply.status(message.includes('alias') ? 409 : 404).send({ message })
  }
}

export async function accessLinkController(
  request: FastifyRequest<{ Params: LinkParams }>,
  reply: FastifyReply,
) {
  try {
    const link = await accessLink(request.params.id)
    return reply.send(link)
  } catch (error) {
    return reply.status(404).send({
      message: error instanceof Error ? error.message : 'Erro ao acessar link',
    })
  }
}

export async function accessLinkByShortUrlController(
  request: FastifyRequest<{ Params: { shortUrl: string } }>,
  reply: FastifyReply,
) {
  try {
    const link = await accessLinkByShortUrl(request.params.shortUrl)
    return reply.send(link)
  } catch (error) {
    return reply.status(404).send({
      message: error instanceof Error ? error.message : 'Erro ao acessar link',
    })
  }
}

export async function redirectByShortUrlController(
  request: FastifyRequest<{ Params: { shortUrl: string } }>,
  reply: FastifyReply,
) {
  try {
    const link = await accessLinkByShortUrl(request.params.shortUrl)
    // 302 (e no-store): redirect temporário para o navegador não cachear
    // e todo acesso passar pelo servidor, mantendo o access_count correto
    return reply
      .header('cache-control', 'no-store')
      .redirect(link.originUrl, 302)
  } catch (error) {
    return reply.status(404).send({
      message: error instanceof Error ? error.message : 'Link não encontrado',
    })
  }
}

export async function deleteLinkController(
  request: FastifyRequest<{ Params: LinkParams }>,
  reply: FastifyReply,
) {
  try {
    await deleteLink(request.params.id)
    return reply.status(204).send()
  } catch (error) {
    return reply.status(404).send({
      message: error instanceof Error ? error.message : 'Erro ao excluir link',
    })
  }
}
