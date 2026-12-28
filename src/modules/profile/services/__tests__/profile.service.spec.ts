import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackendUserDto } from '@/modules/auth/models/auth.model'
import { currentUser, logout } from '@/modules/auth/services/auth.service'
import {
  changePassword,
  getProfile,
  resolveMediaUrl,
  updateProfile,
  uploadAvatar,
} from '../profile.service'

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
    localStorage.clear()
  })

  afterEach(async () => {
    await logout()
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

  it('resolves backend relative media URLs and uploads avatar as FormData', async () => {
    expect(resolveMediaUrl(null)).toBeNull()
    expect(resolveMediaUrl('https://cdn.example.com/a.webp')).toBe('https://cdn.example.com/a.webp')
    expect(resolveMediaUrl('/uploads/avatars/a.webp')).toMatch(/\/uploads\/avatars\/a\.webp$/)

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { ...sampleUser, photoUrl: '/uploads/avatars/u.webp' },
          photoUrl: '/uploads/avatars/u.webp',
          photoThumbnailUrl: '/uploads/avatars/u-thumb.webp',
        }),
        { status: 201, headers: { 'content-type': 'application/json' } },
      ),
    )

    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({ token: 'jwt-test', user: { ...sampleUser, name: 'Alex Vázquez' } }),
    )

    const file = new File(['abc'], 'avatar.png', { type: 'image/png' })
    const result = await uploadAvatar(file)
    expect(result.photoUrl).toBe('/uploads/avatars/u.webp')
    expect(result.photoThumbnailUrl).toBe('/uploads/avatars/u-thumb.webp')
    expect(currentUser.value?.photoUrl).toBe('/uploads/avatars/u.webp')
    const [, init] = fetchMock.mock.calls[0]!
    expect(init?.body).toBeInstanceOf(FormData)
  })

  it('validates and sends PATCH /users/me/password when changing password', async () => {
    await expect(changePassword({ currentPassword: '', newPassword: 'NewPassword123' })).rejects.toThrow(
      'Ingresa tu contraseña actual.',
    )
    await expect(
      changePassword({ currentPassword: 'OldPassword123', newPassword: 'short' }),
    ).rejects.toThrow('La nueva contraseña debe tener al menos 8 caracteres.')
    await expect(
      changePassword({ currentPassword: 'SamePassword123', newPassword: 'SamePassword123' }),
    ).rejects.toThrow('La nueva contraseña debe ser diferente a la actual.')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Password updated successfully' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const result = await changePassword({
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword456',
    })
    expect(result).toEqual({ message: 'Password updated successfully' })
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/users\/me\/password$/)
    expect(init?.method).toBe('PATCH')
    expect(init?.body).toBe(
      JSON.stringify({
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
      }),
    )
  })
})
