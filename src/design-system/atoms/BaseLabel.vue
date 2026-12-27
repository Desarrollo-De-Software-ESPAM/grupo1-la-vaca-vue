<script setup lang="ts">
export interface BaseLabelProps {
  /** Target input id */
  forId?: string
  /** Displays a required indicator */
  required?: boolean
}

withDefaults(defineProps<BaseLabelProps>(), {
  forId: undefined,
  required: false,
})
</script>

<template>
  <label :for="forId" class="base-label">
    <slot />
    <span v-if="required" class="base-label__required" aria-hidden="true">*</span>
  </label>
</template>

<style scoped lang="scss">
.base-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  line-height: var(--line-height-snug);

  &__required {
    color: var(--color-danger);
  }
}
</style>
