import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthApiResponse } from '../../models/auth.model'
import {
  fetchAuthenticatedUser,
  getCurrentSession,
  getCurrentUser,
  login,
  logout,
  register,
} from '../auth.service'

const mockAuthResponse: AuthApiResponse = {
  accessToken: 'jwt-access-token',
  user: {
    id: '550e8400-e29b-41d4-a716-446655440000',
    firstName: 'Alex',
    lastName: 'Vázquez',
    identificationNumber: '1312345678',
    email: 'alex.vazquez@espam.edu.ec',
    phone: '+593 99 000 0000',
    photoUrl: null,
    role: 'organizer',
    emailVerified: true,
    isBlocked: false,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-01-15T10:00:00.000Z',
  },
}

describe('auth.service', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
  })

  afterEach(async () => {
    await logout()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns null when no session exists', () => {
    expect(getCurrentSession()).toBeNull()
    expect(getCurrentUser()).toBeNull()
  })

  it('logs in via POST /auth/login and persists mapped session', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(mockAuthResponse), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const session = await login({
      email: '  ALEX.VAZQUEZ@espam.edu.ec  ',
      password: 'password123',
    })

    expect(session.token).toBe('jwt-access-token')
    expect(session.user.name).toBe('Alex Vázquez')
    expect(session.user.email).toBe('alex.vazquez@espam.edu.ec')
    expect(getCurrentUser()?.id).toBe(mockAuthResponse.user.id)
    expect(localStorage.getItem('la-vaca-session')).toContain('jwt-access-token')

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/auth\/login$/)
    expect(init?.body).toBe(
      JSON.stringify({ email: 'alex.vazquez@espam.edu.ec', password: 'password123' }),
    )
    expect(new Headers(init?.headers).get('Authorization')).toBeNull()
  })

  it('propagates backend error when login fails', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Invalid credentials' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await expect(login({ email: 'bad@espam.edu.ec', password: 'password123' })).rejects.toThrow(
      'Invalid credentials',
    )
  })

  it('registers via POST /auth/register without persisting a session', async () => {
    const registerResponse = {
      message: 'Cuenta creada correctamente. Te enviamos un correo para confirmar tu cuenta.',
      user: { ...mockAuthResponse.user, emailVerified: false },
    }
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(registerResponse), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const result = await register({
      firstName: '  Alex ',
      lastName: ' Vázquez  ',
      identificationNumber: ' 1312345678 ',
      email: ' ALEX@espam.edu.ec ',
      password: 'password123',
      phone: '  +593 99 000 0000  ',
    })

    expect(result.message).toContain('Cuenta creada')
    expect(result.user.emailVerified).toBe(false)
    expect(getCurrentSession()).toBeNull()
    expect(localStorage.getItem('la-vaca-session')).toBeNull()
    const [, init] = fetchMock.mock.calls[0]!
    expect(init?.body).toBe(
      JSON.stringify({
        firstName: 'Alex',
        lastName: 'Vázquez',
        identificationNumber: '1312345678',
        email: 'alex@espam.edu.ec',
        password: 'password123',
        phone: '+593 99 000 0000',
      }),
    )
  })

  it('omits optional phone when blank on register', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          message: 'Cuenta creada',
          user: { ...mockAuthResponse.user, emailVerified: false },
        }),
        {
          status: 201,
          headers: { 'content-type': 'application/json' },
        },
      ),
    )

    const result = await register({
      firstName: 'Alex',
      lastName: 'Vázquez',
      identificationNumber: '1312345678',
      email: 'alex@espam.edu.ec',
      password: 'password123',
      phone: '   ',
    })

    expect(result.user.email).toBe('alex.vazquez@espam.edu.ec')
    const parsedBody = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)) as Record<
      string,
      unknown
    >
    expect('phone' in parsedBody).toBe(false)
  })

  it('sends Bearer token when fetching /auth/me', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockAuthResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ sub: mockAuthResponse.user.id, email: mockAuthResponse.user.email }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        ),
      )

    await login({ email: 'alex.vazquez@espam.edu.ec', password: 'password123' })
    const profile = await fetchAuthenticatedUser()

    expect(profile.sub).toBe(mockAuthResponse.user.id)
    const [url, init] = fetchMock.mock.calls[1]!
    expect(url).toMatch(/\/auth\/me$/)
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-access-token')
  })
})
