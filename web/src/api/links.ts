import { api } from './client'

export type Link = {
  id: string
  originUrl: string
  shortUrl: string
  accessCount: number
  createdAt: string
}

export type CreateLinkInput = {
  originUrl: string
  shortUrl: string
}

export type UpdateLinkInput = Partial<CreateLinkInput>

export const linksApi = {
  get: () => api<Link[]>('/links'),
  find: (id: string) => api<Link>(`/links/${id}`),
  create: (data: CreateLinkInput) => api<Link>('/links', { method: 'POST', body: data }),
  update: (id: string, data: UpdateLinkInput) =>
    api<Link>(`/links/${id}`, { method: 'PUT', body: data }),
  access: (id: string) => api<Link>(`/links/${id}/access`, { method: 'PATCH' }),
  exportCsv: () => api<{ reportUrl: string }>('/links/exports', { method: 'POST' }),
  accessByShortUrl: (shortUrl: string) =>
    api<Link>(`/links/short/${shortUrl}/access`, { method: 'PATCH' }),
  delete: (id: string) => api<void>(`/links/${id}`, { method: 'DELETE' }),
}
