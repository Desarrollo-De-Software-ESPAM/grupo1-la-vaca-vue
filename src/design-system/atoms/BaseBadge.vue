<script setup lang="ts">
export interface BaseBadgeProps {
  /** Semantic color variant */
  variant?: 'info' | 'success' | 'warning' | 'primary' | 'neutral'
}

withDefaults(defineProps<BaseBadgeProps>(), {
  variant: 'info',
})
</script>

<template>
  <span class="base-badge" :class="`base-badge--${variant}`">
    <slot />
  </span>
</template>

<style scoped lang="scss">
.base-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-snug);
  border: 1px solid transparent;

  &--info {
    background-color: var(--color-secondary-soft);
    color: var(--color-secondary-text);
    border-color: var(--color-secondary-border);
  }

  &--success {
    background-color: var(--color-success-soft);
    color: var(--color-success-text);
  }

  &--warning {
    background-color: var(--color-warning-soft);
    color: var(--color-warning-text);
  }

  &--primary {
    background-color: var(--color-primary-soft);
    color: var(--color-text-on-primary);
  }

  &--neutral {
    background-color: var(--color-surface-subtle);
    color: var(--color-text-secondary);
    border-color: var(--color-border);
  }
}
</style>
