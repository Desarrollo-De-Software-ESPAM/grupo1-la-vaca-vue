<script setup lang="ts">
export interface BaseChipProps {
  /** Visual emphasis variant */
  variant?: 'default' | 'success' | 'accent'
}

withDefaults(defineProps<BaseChipProps>(), {
  variant: 'default',
})
</script>

<template>
  <span class="base-chip" :class="`base-chip--${variant}`">
    <slot />
  </span>
</template>

<style scoped lang="scss">
.base-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  line-height: 1.2;
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);

  &--success {
    background-color: var(--color-surface);
    color: var(--color-success-text);
    border-color: var(--color-success-soft);
  }

  &--accent {
    background-color: var(--color-primary-soft);
    color: var(--color-text-on-primary);
    border-color: transparent;
  }
}
</style>
