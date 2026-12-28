<script setup lang="ts">
export interface AuthLayoutProps {
  title?: string
  subtitle?: string
  wide?: boolean
}

withDefaults(defineProps<AuthLayoutProps>(), {
  title: undefined,
  subtitle: undefined,
  wide: false,
})
</script>

<template>
  <div class="auth-layout">
    <div v-if="$slots.header" class="auth-layout__header">
      <slot name="header" />
    </div>

    <main class="auth-layout__main">
      <section class="auth-layout__card" :class="{ 'auth-layout__card--wide': wide }">
        <div v-if="title || subtitle || $slots.heading" class="auth-layout__heading">
          <slot name="heading">
            <h1 v-if="title" class="auth-layout__title">{{ title }}</h1>
            <p v-if="subtitle" class="auth-layout__subtitle">{{ subtitle }}</p>
          </slot>
        </div>

        <div class="auth-layout__body">
          <slot />
        </div>

        <footer v-if="$slots.footer" class="auth-layout__footer">
          <slot name="footer" />
        </footer>
      </section>
    </main>

    <div v-if="$slots['page-footer']" class="auth-layout__page-footer">
      <slot name="page-footer" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/tokens' as *;

.auth-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
  background-image: var(--color-bg-gradient);

  &__header {
    width: 100%;
  }

  &__page-footer {
    width: 100%;
    margin-top: auto;
  }

  &__main {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-4);

    @include respond-to(md) {
      padding: var(--space-8);
    }

    &--wide {
      @include respond-to(md) {
        max-width: 720px;
      }
    }
  }

  &__card {
    width: 100%;
    max-width: 440px;
    padding: var(--space-6);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);

    @include respond-to(md) {
      padding: var(--space-8);
    }

    &--wide {
      @include respond-to(md) {
        max-width: 720px;
      }
    }
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    text-align: center;
  }

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    line-height: var(--line-height-tight);
    color: var(--color-text);
  }

  &__subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__footer {
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    text-align: center;
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}
</style>

