import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { login, logout } from '@/modules/auth/services/auth.service'
import { getProfile, updateProfile } from '../profile.service'

describe('profile.service', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })

  afterEach(async () => {
    const p = logout()
    await vi.runAllTimersAsync()
    await p
    vi.useRealTimers()
  })

  it('returns default profile and syncs with logged-in user', async () => {
    const initialPromise = getProfile()
    await vi.runAllTimersAsync()
    const initial = await initialPromise
    expect(initial.email).toBe('alex.vazquez@espam.edu.ec')

    const loginPromise = login({ email: 'geovanny.rios@espam.edu.ec', password: 'password123' })
    await vi.runAllTimersAsync()
    await loginPromise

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
