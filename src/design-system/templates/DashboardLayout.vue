<script setup lang="ts">
export interface DashboardLayoutProps {
  title?: string
  subtitle?: string
}

withDefaults(defineProps<DashboardLayoutProps>(), {
  title: undefined,
  subtitle: undefined,
})
</script>

<template>
  <div class="dashboard-layout">
    <div v-if="$slots.navbar" class="dashboard-layout__navbar">
      <slot name="navbar" />
    </div>

    <main class="container dashboard-layout__main">
      <header v-if="title || subtitle || $slots.header" class="dashboard-layout__header">
        <slot name="header">
          <div class="dashboard-layout__heading">
            <h1 v-if="title" class="dashboard-layout__title">{{ title }}</h1>
            <p v-if="subtitle" class="dashboard-layout__subtitle">{{ subtitle }}</p>
          </div>
          <div v-if="$slots.actions" class="dashboard-layout__actions">
            <slot name="actions" />
          </div>
        </slot>
      </header>

      <div class="dashboard-layout__content">
        <slot />
      </div>
    </main>

    <footer v-if="$slots.footer" class="dashboard-layout__footer">
      <div class="container">
        <slot name="footer" />
      </div>
    </footer>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/tokens' as *;

.dashboard-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
  background-image: var(--color-bg-gradient);

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    padding-block: var(--space-6);

    @include respond-to(md) {
      padding-block: var(--space-8);
    }
  }

  &__header {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);

    @include respond-to(md) {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    line-height: var(--line-height-tight);
    color: var(--color-text);

    @include respond-to(md) {
      font-size: var(--font-size-3xl);
    }
  }

  &__subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  &__footer {
    padding-block: var(--space-6);
    border-top: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
}
</style>

