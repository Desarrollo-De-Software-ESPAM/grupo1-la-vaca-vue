import { computed, ref } from 'vue'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: number
  type: ToastType
  message: string
}

export interface NotifyOptions {
  /** Auto-dismiss delay in milliseconds. Set to `0` to keep open until manually closed. */
  duration?: number
}

interface ToastTimerState {
  timerId: ReturnType<typeof setTimeout> | null
  remainingMs: number
  startedAt: number
}

const DEFAULT_DURATION_MS = 4500

const items = ref<ToastItem[]>([])
const timers = new Map<number, ToastTimerState>()
let nextId = 1

/** Reactive list of active global toast notifications. */
export const notifications = computed(() => items.value)

function startTimer(id: number, durationMs: number): void {
  const existing = timers.get(id)
  if (existing?.timerId) {
    clearTimeout(existing.timerId)
  }

  const startedAt = Date.now()
  const timerId = setTimeout(() => dismissNotification(id), durationMs)
  timers.set(id, { timerId, remainingMs: durationMs, startedAt })
}

/**
 * Pauses the auto-dismiss countdown for a notification (e.g., on pointer hover).
 */
export function pauseNotification(id: number): void {
  const state = timers.get(id)
  if (!state || state.timerId === null) return

  clearTimeout(state.timerId)
  const elapsed = Math.max(0, Date.now() - state.startedAt)
  timers.set(id, {
    timerId: null,
    remainingMs: Math.max(0, state.remainingMs - elapsed),
    startedAt: 0,
  })
}

/**
 * Resumes the remaining auto-dismiss countdown for a paused notification.
 */
export function resumeNotification(id: number): void {
  const state = timers.get(id)
  if (!state || state.timerId !== null) return

  if (state.remainingMs <= 0) {
    dismissNotification(id)
    return
  }

  startTimer(id, state.remainingMs)
}

/**
 * Dismisses a notification by its unique id.
 */
export function dismissNotification(id: number): void {
  const state = timers.get(id)
  if (state?.timerId) {
    clearTimeout(state.timerId)
  }
  timers.delete(id)
  items.value = items.value.filter((item) => item.id !== id)
}

/**
 * Clears all active notifications.
 */
export function clearNotifications(): void {
  for (const state of timers.values()) {
    if (state.timerId) {
      clearTimeout(state.timerId)
    }
  }
  timers.clear()
  items.value = []
}

/**
 * Pushes a new global toast alert that can be dismissed manually with a close button.
 */
export function notify(type: ToastType, message: string, options: NotifyOptions = {}): number {
  const id = nextId++
  items.value = [...items.value, { id, type, message }]

  const duration = options.duration ?? DEFAULT_DURATION_MS
  if (duration > 0) {
    startTimer(id, duration)
  }

  return id
}
