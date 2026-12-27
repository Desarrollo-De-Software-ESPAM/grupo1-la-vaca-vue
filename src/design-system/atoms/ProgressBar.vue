<script setup lang="ts">
import { computed } from 'vue'

export interface ProgressBarProps {
  /** Current accumulated value */
  value: number
  /** Target maximum value */
  max?: number
  /** Accessible label for screen readers */
  ariaLabel?: string
}

const props = withDefaults(defineProps<ProgressBarProps>(), {
  max: 100,
  ariaLabel: 'Progreso',
})

const percentage = computed<number>(() => {
  if (props.max <= 0) return 0
  const raw = (props.value / props.max) * 100
  return Math.min(100, Math.max(0, Math.round(raw)))
})
</script>

<template>
  <div
    class="progress-bar"
    role="progressbar"
    :aria-label="ariaLabel"
    :aria-valuenow="percentage"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="progress-bar__fill" :style="{ width: `${percentage}%` }" />
  </div>
</template>

<style scoped lang="scss">
.progress-bar {
  width: 100%;
  height: 8px;
  background-color: var(--color-surface-subtle);
  border-radius: var(--radius-full);
  overflow: hidden;

  &__fill {
    height: 100%;
    background-color: var(--color-secondary);
    border-radius: var(--radius-full);
    transition: width var(--transition-base);
  }
}
</style>
