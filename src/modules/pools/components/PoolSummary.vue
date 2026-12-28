<script setup lang="ts">
import { computed } from 'vue'
import { BaseBadge } from '@/design-system/atoms'
import { VacaProgress } from '@/design-system/molecules'
import type { Pool } from '../models/pool.model'

export interface PoolSummaryProps {
  /** Pool data to render */
  pool: Pool
}

const props = defineProps<PoolSummaryProps>()

const badgeInfo = computed(() => {
  if (props.pool.status === 'closed') {
    return { label: 'Cerrada', variant: 'neutral' as const }
  }
  if (props.pool.status === 'completed') {
    return { label: 'Meta cumplida', variant: 'success' as const }
  }
  const ratio = props.pool.goalAmount > 0 ? props.pool.collectedAmount / props.pool.goalAmount : 0
  if (ratio >= 0.8) {
    return { label: '¡Casi listo!', variant: 'info' as const }
  }
  return { label: 'Activa', variant: 'primary' as const }
})
</script>

<template>
  <article class="pool-summary">
    <header class="pool-summary__header">
      <div class="pool-summary__title-group">
        <span v-if="pool.emoji" class="pool-summary__emoji" aria-hidden="true">
          {{ pool.emoji }}
        </span>
        <h2 class="pool-summary__title">{{ pool.name }}</h2>
      </div>
      <BaseBadge :variant="badgeInfo.variant">{{ badgeInfo.label }}</BaseBadge>
    </header>

    <p class="pool-summary__description">{{ pool.description }}</p>

    <VacaProgress :collected="pool.collectedAmount" :goal="pool.goalAmount" />

    <footer class="pool-summary__footer">
      <span class="pool-summary__count tabular-nums">
        {{ pool.contributionsCount }} aportes
      </span>
      <slot name="actions" />
    </footer>
  </article>
</template>

<style scoped lang="scss">
.pool-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition:
    transform var(--transition-fast),
    box-shadow var(--transition-fast);

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__title-group {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__emoji {
    font-size: var(--font-size-xl);
    line-height: 1;
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
    line-height: var(--line-height-snug);
  }

  &__description {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
  }

  &__count {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    font-weight: var(--font-weight-medium);
  }
}
</style>
