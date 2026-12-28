import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { login, logout } from '@/modules/auth/services/auth.service'
import { getProfile, updateProfile } from '../profile.service'

describe('profile.service', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
  })

  afterEach(async () => {
    await logout()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('returns default profile and syncs with logged-in user', async () => {
    const initialPromise = getProfile()
    await vi.runAllTimersAsync()
    const initial = await initialPromise
    expect(initial.email).toBe('alex.vazquez@espam.edu.ec')

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: 'jwt-profile-test',
          user: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            firstName: 'Geovanny',
            lastName: 'Ríos',
            identificationNumber: '1312345679',
            email: 'geovanny.rios@espam.edu.ec',
            phone: null,
            photoUrl: null,
            role: 'member',
            emailVerified: true,
            isBlocked: false,
            createdAt: '2026-01-16T12:00:00.000Z',
            updatedAt: '2026-01-16T12:00:00.000Z',
          },
        }),
        {
          status: 200,
          headers: { 'content-type': 'application/json' },
        },
      ),
    )

    await login({ email: 'geovanny.rios@espam.edu.ec', password: 'password123' })

    const syncedPromise = getProfile()
    await vi.runAllTimersAsync()
    const synced = await syncedPromise
    expect(synced.name).toBe('Geovanny Ríos')
  })

  it('updates profile and rejects empty name', async () => {
    const updatePromise = updateProfile({
      name: '  Geovanny Updated  ',
      phone: '  +593 99 111 2222  ',
      bio: '  Dev  ',
    })
    await vi.runAllTimersAsync()
    const updated = await updatePromise
    expect(updated.name).toBe('Geovanny Updated')
    expect(updated.phone).toBe('+593 99 111 2222')
    expect(updated.bio).toBe('Dev')

    const failPromise = updateProfile({ name: '   ' })
    const assertion = expect(failPromise).rejects.toThrow('El nombre no puede estar vacío.')
    await vi.runAllTimersAsync()
    await assertion
  })
})
