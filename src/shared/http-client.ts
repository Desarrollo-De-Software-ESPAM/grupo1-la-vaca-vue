import { env } from './env'

export type AccessTokenGetter = () => string | null

export interface ApiErrorBody {
  message?: string | string[]
  error?: string
  statusCode?: number
}

/**
 * Normalized HTTP error thrown when an API request fails.
 */
export class ApiError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  skipAuth?: boolean
}

let getAccessToken: AccessTokenGetter = () => null

/**
 * Registers a callback that provides the current JWT access token.
 * Keeps the HTTP client decoupled from domain modules (e.g., auth).
 */
export function setAccessTokenGetter(getter: AccessTokenGetter): void {
  getAccessToken = getter
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${env.apiBaseUrl}${normalizedPath}`
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const body = payload as ApiErrorBody
    if (Array.isArray(body.message) && body.message.length > 0) {
      return body.message.join('. ')
    }
    if (typeof body.message === 'string' && body.message.trim().length > 0) {
      return body.message
    }
    if (typeof body.error === 'string' && body.error.trim().length > 0) {
      return body.error
    }
  }
  return fallback
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return text.length > 0 ? text : undefined
}

/**
 * Performs a typed HTTP request against the configured backend API.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options
  const headers = new Headers(customHeaders)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  const hasBody = body !== undefined
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (hasBody && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (!skipAuth) {
    const token = getAccessToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  const response = await fetch(buildUrl(path), {
    ...rest,
    headers,
    body: hasBody ? (isFormData ? (body as FormData) : JSON.stringify(body)) : undefined,
  })

  const payload = await parseResponseBody(response)

  if (!response.ok) {
    const fallback = response.statusText || `HTTP error ${response.status}`
    throw new ApiError(response.status, extractErrorMessage(payload, fallback), payload)
  }

  return payload as T
}

/**
 * Convenience wrapper around `apiRequest` for standard REST methods.
 */
export const httpClient = {
  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'GET' })
  },
  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'POST', body })
  },
  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'PUT', body })
  },
  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'PATCH', body })
  },
  delete<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'DELETE' })
  },
}
