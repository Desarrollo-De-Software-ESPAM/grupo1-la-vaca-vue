import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackendUserDto } from '@/modules/auth/models/auth.model'
import { getProfile, updateProfile } from '../profile.service'

const sampleUser: BackendUserDto = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  firstName: 'Alex',
  lastName: 'Vázquez',
  identificationNumber: '1312345678',
  email: 'alex.vazquez@espam.edu.ec',
  phone: '+593 99 000 0000',
  photoUrl: null,
  role: 'user',
  emailVerified: true,
  isBlocked: false,
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
}

describe('profile.service', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('fetches authenticated profile from GET /users/me', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(sampleUser), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const profile = await getProfile()
    expect(profile.name).toBe('Alex Vázquez')
    expect(profile.identificationNumber).toBe('1312345678')
    expect(fetchMock.mock.calls[0]![0]).toMatch(/\/users\/me$/)
  })

  it('updates profile via PATCH /users/:id and validates required names', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ...sampleUser, firstName: 'Alex Updated', phone: null }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const updated = await updateProfile(sampleUser.id, {
      firstName: '  Alex Updated  ',
      lastName: '  Vázquez  ',
      identificationNumber: '  1312345678  ',
      phone: '   ',
    })

    expect(updated.firstName).toBe('Alex Updated')
    expect(updated.phone).toBeUndefined()
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(new RegExp(`/users/${sampleUser.id}$`))
    expect(init?.body).toBe(
      JSON.stringify({
        firstName: 'Alex Updated',
        lastName: 'Vázquez',
        identificationNumber: '1312345678',
        phone: null,
      }),
    )

    await expect(updateProfile(sampleUser.id, { firstName: '  ', lastName: 'X' })).rejects.toThrow(
      'Los nombres no pueden estar vacíos.',
    )
    await expect(updateProfile(sampleUser.id, { firstName: 'X', lastName: '  ' })).rejects.toThrow(
      'Los apellidos no pueden estar vacíos.',
    )
  })
})
