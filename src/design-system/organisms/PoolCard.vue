<script setup lang="ts">
import { BaseBadge, BaseButton } from '../atoms'
import { VacaProgress } from '../molecules'

export interface PoolCardProps {
  id: string
  title: string
  description?: string
  collected: number
  goal: number
  currency?: string
  status?: 'active' | 'completed' | 'closed'
  membersCount?: number
  actionLabel?: string
}

withDefaults(defineProps<PoolCardProps>(), {
  description: '',
  currency: '$',
  status: 'active',
  membersCount: undefined,
  actionLabel: 'Ver vaca',
})

const emit = defineEmits<{
  select: [id: string]
}>()

const statusConfig = {
  active: { label: 'Activa', variant: 'info' as const },
  completed: { label: 'Completada', variant: 'success' as const },
  closed: { label: 'Cerrada', variant: 'neutral' as const },
}
</script>

<template>
  <article class="pool-card">
    <header class="pool-card__header">
      <div class="pool-card__meta">
        <BaseBadge :variant="statusConfig[status].variant">
          {{ statusConfig[status].label }}
        </BaseBadge>
        <span v-if="membersCount !== undefined" class="pool-card__members">
          {{ membersCount }} participantes
        </span>
      </div>

      <h3 class="pool-card__title">{{ title }}</h3>
      <p v-if="description" class="pool-card__description">{{ description }}</p>
    </header>

    <div class="pool-card__progress">
      <VacaProgress :collected="collected" :goal="goal" :currency="currency" />
    </div>

    <footer class="pool-card__footer">
      <slot name="actions">
        <BaseButton variant="outline" size="sm" block @click="emit('select', id)">
          {{ actionLabel }}
        </BaseButton>
      </slot>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.pool-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  height: 100%;
  padding: var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition:
    box-shadow var(--transition-base),
    border-color var(--transition-base),
    transform var(--transition-base);

  &:hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }

  &__header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  &__members {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    line-height: var(--line-height-snug);
    color: var(--color-text);
  }

  &__description {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    line-height: var(--line-height-normal);
  }

  &__progress {
    margin-top: auto;
  }

  &__footer {
    padding-top: var(--space-2);
  }
}
</style>
