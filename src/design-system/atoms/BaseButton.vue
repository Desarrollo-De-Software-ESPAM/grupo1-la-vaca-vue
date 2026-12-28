<script setup lang="ts">
export interface BaseButtonProps {
  /** Visual style variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  /** Button size */
  size?: 'sm' | 'md' | 'lg'
  /** Native button type */
  type?: 'button' | 'submit' | 'reset'
  /** Disables interaction */
  disabled?: boolean
  /** Shows loading state and disables interaction */
  loading?: boolean
  /** Expands button to 100% width */
  block?: boolean
}

withDefaults(defineProps<BaseButtonProps>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="base-button"
    :class="[
      `base-button--${variant}`,
      `base-button--${size}`,
      { 'base-button--block': block, 'base-button--loading': loading },
    ]"
  >
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border-radius: var(--radius-full);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    box-shadow var(--transition-fast),
    transform var(--transition-fast);

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--sm {
    min-height: 36px;
    padding: var(--space-2) var(--space-4);
    font-size: var(--font-size-sm);
  }

  &--md {
    min-height: 44px;
    padding: var(--space-3) var(--space-6);
    font-size: var(--font-size-base);
  }

  &--lg {
    min-height: 52px;
    padding: var(--space-4) var(--space-8);
    font-size: var(--font-size-lg);
  }

  &--primary {
    background-color: var(--color-primary);
    color: var(--color-text-on-primary);
    box-shadow: var(--shadow-xs);

    &:hover:not(:disabled) {
      background-color: var(--color-primary-hover);
      box-shadow: var(--shadow-sm);
    }

    &:active:not(:disabled) {
      background-color: var(--color-primary-active);
    }
  }

  &--secondary {
    background-color: var(--color-secondary);
    color: var(--color-text-on-secondary);

    &:hover:not(:disabled) {
      background-color: var(--color-secondary-hover);
      box-shadow: var(--shadow-sm);
    }
  }

  &--outline {
    background-color: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-border-strong);

    &:hover:not(:disabled) {
      background-color: var(--color-surface-subtle);
      border-color: var(--color-text-muted);
    }
  }

  &--ghost {
    background-color: transparent;
    color: var(--color-text-secondary);

    &:hover:not(:disabled) {
      background-color: var(--color-surface-subtle);
      color: var(--color-text);
    }
  }

  &--danger {
    background-color: var(--color-surface);
    color: var(--color-danger);
    border: 1px solid var(--color-danger);

    &:hover:not(:disabled) {
      background-color: var(--color-danger-soft);
    }
  }

  &--block {
    width: 100%;
  }

  &__spinner {
    width: 1em;
    height: 1em;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: var(--radius-full);
    animation: spin 0.7s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
