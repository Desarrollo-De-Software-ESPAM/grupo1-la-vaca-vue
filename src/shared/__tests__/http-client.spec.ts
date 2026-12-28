import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, httpClient, setAccessTokenGetter } from '../http-client'

describe('httpClient', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    setAccessTokenGetter(() => null)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    setAccessTokenGetter(() => null)
  })

  it('performs a GET request and parses JSON response', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ id: '1' }]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const result = await httpClient.get<Array<{ id: string }>>('/goals')

    expect(result).toEqual([{ id: '1' }])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/goals$/)
    expect(init?.method).toBe('GET')
    const headers = new Headers(init?.headers)
    expect(headers.get('Accept')).toBe('application/json')
    expect(headers.get('Content-Type')).toBeNull()
    expect(headers.get('Authorization')).toBeNull()
  })

  it('normalizes paths missing a leading slash', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await httpClient.get('goals')
    const [url] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/goals$/)
  })

  it('attaches Bearer token when registered and skipAuth is false', async () => {
    setAccessTokenGetter(() => 'jwt-token-123')
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'u1' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await httpClient.get('/users/me')
    const headers = new Headers(fetchMock.mock.calls[0]![1]?.headers)
    expect(headers.get('Authorization')).toBe('Bearer jwt-token-123')
  })

  it('omits Bearer token when skipAuth is true', async () => {
    setAccessTokenGetter(() => 'jwt-token-123')
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ accessToken: 'abc' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await httpClient.post('/auth/login', { email: 'a@b.com', password: 'password123' }, { skipAuth: true })
    const [, init] = fetchMock.mock.calls[0]!
    const headers = new Headers(init?.headers)
    expect(headers.get('Authorization')).toBeNull()
    expect(headers.get('Content-Type')).toBe('application/json')
    expect(init?.body).toBe(JSON.stringify({ email: 'a@b.com', password: 'password123' }))
  })

  it('supports put, patch, delete and 204 responses', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ updated: true }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ patched: true }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    expect(await httpClient.put('/goals/1', { name: 'A' })).toEqual({ updated: true })
    expect(await httpClient.patch('/goals/1', { name: 'B' })).toEqual({ patched: true })
    expect(await httpClient.delete('/goals/1')).toBeUndefined()

    expect(fetchMock.mock.calls[0]![1]?.method).toBe('PUT')
    expect(fetchMock.mock.calls[1]![1]?.method).toBe('PATCH')
    expect(fetchMock.mock.calls[2]![1]?.method).toBe('DELETE')
  })

  it('throws ApiError with joined message array from NestJS validation errors', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          statusCode: 400,
          message: ['Invalid email format', 'Password must be at least 8 characters'],
        }),
        {
          status: 400,
          headers: { 'content-type': 'application/json' },
        },
      ),
    )

    await expect(httpClient.post('/auth/login', {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Invalid email format. Password must be at least 8 characters',
    })
  })

  it('throws ApiError with string message or error field', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        }),
      )

    await expect(httpClient.get('/goals')).rejects.toThrow('Unauthorized')
    await expect(httpClient.get('/admin/metrics')).rejects.toThrow('Forbidden')
  })

  it('handles non-JSON text and empty error responses', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response('Plain failure', {
          status: 500,
          statusText: 'Internal Server Error',
          headers: { 'content-type': 'text/plain' },
        }),
      )
      .mockResolvedValueOnce(new Response('', { status: 502 }))

    await expect(httpClient.get('/fail-text')).rejects.toMatchObject({
      status: 500,
      message: 'Internal Server Error',
      details: 'Plain failure',
    })

    await expect(httpClient.get('/fail-empty')).rejects.toBeInstanceOf(ApiError)
  })
})
