import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getCurrentSession,
  getCurrentUser,
  login,
  logout,
  register,
} from '../auth.service'

describe('auth.service', () => {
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

  it('returns null when no session exists', () => {
    expect(getCurrentSession()).toBeNull()
    expect(getCurrentUser()).toBeNull()
  })

  it('logs in with valid credentials and persists session without password', async () => {
    const promise = login({
      email: 'ALEX.VAZQUEZ@espam.edu.ec',
      password: 'password123',
    })
    await vi.runAllTimersAsync()
    const session = await promise

    expect(session.user.email).toBe('alex.vazquez@espam.edu.ec')
    expect('password' in session.user).toBe(false)
    expect(getCurrentUser()?.id).toBe('usr-1')
    expect(localStorage.getItem('la-vaca-session')).toContain('alex.vazquez@espam.edu.ec')
  })

  it('rejects invalid login credentials', async () => {
    const promise = login({ email: 'nope@espam.edu.ec', password: 'wrong' })
    const assertion = expect(promise).rejects.toThrow('Credenciales inválidas')
    await vi.runAllTimersAsync()
    await assertion
  })

  it('registers a new user and rejects duplicate email', async () => {
    const email = `nuevo-${Date.now()}@espam.edu.ec`
    const regPromise = register({ name: '  Nuevo User  ', email, password: 'password123' })
    await vi.runAllTimersAsync()
    const session = await regPromise

    expect(session.user.name).toBe('Nuevo User')
    expect(session.user.role).toBe('member')

    const dupPromise = register({ name: 'Dup', email, password: 'password123' })
    const assertion = expect(dupPromise).rejects.toThrow('Ya existe una cuenta registrada')
    await vi.runAllTimersAsync()
    await assertion
  })
})
