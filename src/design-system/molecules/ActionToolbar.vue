<script setup lang="ts">
export interface ActionToolbarProps {
  /** Accessible label describing the toolbar region */
  ariaLabel?: string
}

withDefaults(defineProps<ActionToolbarProps>(), {
  ariaLabel: 'Acciones de la página',
})
</script>

<template>
  <div class="action-toolbar" role="toolbar" :aria-label="ariaLabel">
    <div v-if="$slots.leading" class="action-toolbar__leading">
      <slot name="leading" />
    </div>
    <div v-if="$slots.trailing" class="action-toolbar__trailing">
      <slot name="trailing" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.action-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  width: 100%;

  &__leading,
  &__trailing {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
  }

  &__trailing {
    margin-inline-start: auto;
  }
}
</style>
