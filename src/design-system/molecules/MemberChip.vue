<script setup lang="ts">
import { BaseChip } from '../atoms'

export interface MemberChipProps {
  /** Participant display name */
  name: string
  /** Optional contribution amount */
  amount?: number
  /** Currency symbol */
  currency?: string
}

withDefaults(defineProps<MemberChipProps>(), {
  amount: undefined,
  currency: '$',
})
</script>

<template>
  <BaseChip :variant="amount !== undefined ? 'success' : 'default'" class="member-chip">
    <span v-if="amount !== undefined" class="member-chip__amount tabular-nums">
      +{{ currency }}{{ amount }}
    </span>
    <span class="member-chip__name">{{ name }}</span>
    <span v-if="amount !== undefined" class="member-chip__label">aportó</span>
  </BaseChip>
</template>

<style scoped lang="scss">
.member-chip {
  &__amount {
    font-weight: var(--font-weight-bold);
    color: var(--color-success-text);
  }

  &__name {
    color: var(--color-text);
    font-weight: var(--font-weight-medium);
  }

  &__label {
    color: var(--color-text-secondary);
  }
}
</style>
