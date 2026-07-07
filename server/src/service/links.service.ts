import { desc, eq, ne, and, sql } from 'drizzle-orm'
import { db } from '../db'
import { links } from '../db/schema'

type CreateLinkInput = {
  originUrl: string
  shortUrl: string
}

type UpdateLinkInput = {
  originUrl?: string
  shortUrl?: string
}

export async function listLinks() {
  return db.select().from(links).orderBy(desc(links.createdAt))
}

export async function getLinkById(id: string) {
  const [link] = await db.select().from(links).where(eq(links.id, id))

  if (!link) {
    throw new Error('Link não encontrado')
  }

  return link
}

export async function createLink({ originUrl, shortUrl }: CreateLinkInput) {
  const [existing] = await db
    .select({ id: links.id })
    .from(links)
    .where(eq(links.shortUrl, shortUrl))

  if (existing) {
    throw new Error('Já existe um link com esse alias')
  }

  const [link] = await db.insert(links).values({ originUrl, shortUrl }).returning()

  return link
}

export async function updateLink(id: string, data: UpdateLinkInput) {
  if (data.shortUrl) {
    const [existing] = await db
      .select({ id: links.id })
      .from(links)
      .where(and(eq(links.shortUrl, data.shortUrl), ne(links.id, id)))

    if (existing) {
      throw new Error('Já existe um link com esse alias')
    }
  }

  const [updated] = await db.update(links).set(data).where(eq(links.id, id)).returning()

  if (!updated) {
    throw new Error('Link não encontrado')
  }

  return updated
}

export async function accessLink(id: string) {
  const [link] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.id, id))
    .returning()

  if (!link) {
    throw new Error('Link não encontrado')
  }

  return link
}

export async function accessLinkByShortUrl(shortUrl: string) {
  const [link] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.shortUrl, shortUrl))
    .returning()

  if (!link) {
    throw new Error('Link não encontrado')
  }

  return link
}

export async function deleteLink(id: string) {
  const [deleted] = await db.delete(links).where(eq(links.id, id)).returning()

  if (!deleted) {
    throw new Error('Link não encontrado')
  }

  return deleted
}
