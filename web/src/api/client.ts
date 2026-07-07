const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

type ApiOptions = Omit<RequestInit, 'body'> & { body?: unknown }

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(
  path: string,
  { body, ...options }: ApiOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new ApiError(response.status, data?.message ?? `Erro ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}
