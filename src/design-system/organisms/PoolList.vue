<script setup lang="ts">
import PoolCard from './PoolCard.vue'
import type { PoolCardProps } from './PoolCard.vue'

export interface PoolListProps {
  pools: PoolCardProps[]
  emptyMessage?: string
}

withDefaults(defineProps<PoolListProps>(), {
  emptyMessage: 'No hay vacas disponibles por el momento.',
})

const emit = defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <div v-if="pools.length" class="pool-list">
    <PoolCard
      v-for="pool in pools"
      :key="pool.id"
      v-bind="pool"
      @select="emit('select', $event)"
    />
  </div>

  <div v-else class="pool-list__empty">
    <slot name="empty">
      <p class="pool-list__empty-text">{{ emptyMessage }}</p>
    </slot>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/tokens' as *;

.pool-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);

  @include respond-to(sm) {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-5);
  }

  @include respond-to(lg) {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-6);
  }

  &__empty {
    padding: var(--space-8);
    text-align: center;
    background-color: var(--color-surface);
    border: 1px dashed var(--color-border-strong);
    border-radius: var(--radius-lg);
  }

  &__empty-text {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}
</style>
