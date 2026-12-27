<script setup lang="ts">
import { computed } from 'vue'
import { ProgressBar } from '../atoms'

export interface VacaProgressProps {
  /** Amount collected so far */
  collected: number
  /** Target goal amount */
  goal: number
  /** Currency symbol */
  currency?: string
}

const props = withDefaults(defineProps<VacaProgressProps>(), {
  currency: '$',
})

const percentage = computed<number>(() => {
  if (props.goal <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((props.collected / props.goal) * 100)))
})
</script>

<template>
  <div class="vaca-progress">
    <p class="vaca-progress__summary tabular-nums">
      <strong class="vaca-progress__collected">{{ currency }}{{ collected }}</strong>
      <span class="vaca-progress__meta"> de {{ currency }}{{ goal }} · {{ percentage }}%</span>
    </p>

    <ProgressBar
      :value="collected"
      :max="goal"
      :aria-label="`Recaudado ${currency}${collected} de ${currency}${goal}`"
    />
  </div>
</template>

<style scoped lang="scss">
.vaca-progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__summary {
    font-size: var(--font-size-sm);
    line-height: var(--line-height-snug);
  }

  &__collected {
    color: var(--color-text);
    font-weight: var(--font-weight-bold);
  }

  &__meta {
    color: var(--color-text-secondary);
  }
}
</style>
