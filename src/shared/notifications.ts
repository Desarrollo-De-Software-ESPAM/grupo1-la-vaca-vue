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

const DEFAULT_DURATION_MS = 4500

const items = ref<ToastItem[]>([])
let nextId = 1

/** Reactive list of active global toast notifications. */
export const notifications = computed(() => items.value)

/**
 * Dismisses a notification by its unique id.
 */
export function dismissNotification(id: number): void {
  items.value = items.value.filter((item) => item.id !== id)
}

/**
 * Clears all active notifications.
 */
export function clearNotifications(): void {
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
    setTimeout(() => dismissNotification(id), duration)
  }

  return id
}
