import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearNotifications,
  dismissNotification,
  notifications,
  notify,
  pauseNotification,
  resumeNotification,
} from '../notifications'

describe('notifications store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clearNotifications()
  })

  afterEach(() => {
    clearNotifications()
    vi.useRealTimers()
  })

  it('pushes notifications, dismisses manually, and clears all', () => {
    const id1 = notify('success', 'Guardado', { duration: 0 })
    notify('error', 'Falló', { duration: 0 })
    expect(notifications.value).toHaveLength(2)

    dismissNotification(id1)
    expect(notifications.value).toHaveLength(1)
    expect(notifications.value[0]?.message).toBe('Falló')

    clearNotifications()
    expect(notifications.value).toHaveLength(0)
  })

  it('auto-dismisses notification after configured duration', () => {
    notify('info', 'Temporal', { duration: 1000 })
    expect(notifications.value).toHaveLength(1)

    vi.advanceTimersByTime(1000)
    expect(notifications.value).toHaveLength(0)
  })

  it('pauses countdown on hover and resumes remaining time on leave', () => {
    const id = notify('success', 'Pausable', { duration: 2000 })

    vi.advanceTimersByTime(800)
    pauseNotification(id)

    vi.advanceTimersByTime(5000)
    expect(notifications.value).toHaveLength(1)

    resumeNotification(id)
    vi.advanceTimersByTime(1199)
    expect(notifications.value).toHaveLength(1)

    vi.advanceTimersByTime(1)
    expect(notifications.value).toHaveLength(0)
  })
})
