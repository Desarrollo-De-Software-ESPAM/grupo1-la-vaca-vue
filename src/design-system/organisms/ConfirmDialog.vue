<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { BaseButton } from '../atoms'

export interface ConfirmDialogProps {
  /** Controls dialog visibility */
  open: boolean
  /** Dialog heading */
  title: string
  /** Explanatory body copy */
  message: string
  /** Label for the confirm action button */
  confirmLabel?: string
  /** Label for the cancel action button */
  cancelLabel?: string
  /** Disables actions and displays loading indicator on confirm */
  loading?: boolean
  /** Applies destructive styling to the confirm button */
  destructive?: boolean
}

const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  confirmLabel: 'Confirmar',
  cancelLabel: 'Cancelar',
  loading: false,
  destructive: false,
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const titleId = `confirm-dialog-title-${Math.random().toString(36).slice(2, 9)}`
const descriptionId = `confirm-dialog-desc-${Math.random().toString(36).slice(2, 9)}`

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open && !props.loading) {
    emit('cancel')
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (typeof window === 'undefined') return
    if (isOpen) {
      window.addEventListener('keydown', handleKeydown)
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
})

function handleBackdropClick(): void {
  if (!props.loading) {
    emit('cancel')
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="confirm-dialog__backdrop"
      @click.self="handleBackdropClick"
    >
      <div
        class="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="descriptionId"
      >
        <h2 :id="titleId" class="confirm-dialog__title">{{ title }}</h2>
        <p :id="descriptionId" class="confirm-dialog__message">{{ message }}</p>

        <div class="confirm-dialog__actions">
          <BaseButton
            variant="outline"
            size="sm"
            :disabled="loading"
            @click="emit('cancel')"
          >
            {{ cancelLabel }}
          </BaseButton>
          <BaseButton
            :variant="destructive ? 'danger' : 'primary'"
            size="sm"
            :loading="loading"
            @click="emit('confirm')"
          >
            {{ confirmLabel }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.confirm-dialog {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);

  &__backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-4);
    background-color: rgba(22, 30, 46, 0.45);
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
    line-height: var(--line-height-snug);
  }

  &__message {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    line-height: var(--line-height-normal);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
    padding-top: var(--space-2);
  }
}
</style>
