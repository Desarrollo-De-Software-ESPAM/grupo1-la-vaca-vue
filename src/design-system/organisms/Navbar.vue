<script setup lang="ts">
import { BaseButton } from '../atoms'

defineOptions({ name: 'AppNavbar' })

export interface NavbarLink {
  label: string
  to: string
}

export interface NavbarProps {
  brand?: string
  brandTo?: string
  links?: NavbarLink[]
  actionLabel?: string
  actionTo?: string
  secondaryActionLabel?: string
  secondaryActionTo?: string
}

withDefaults(defineProps<NavbarProps>(), {
  brand: 'La Vaca',
  brandTo: '/',
  links: () => [],
  actionLabel: undefined,
  actionTo: undefined,
  secondaryActionLabel: undefined,
  secondaryActionTo: undefined,
})

const emit = defineEmits<{
  action: []
  'secondary-action': []
}>()
</script>

<template>
  <header class="navbar">
    <div class="container navbar__inner">
      <RouterLink :to="brandTo" class="navbar__brand">
        <slot name="brand">
          <span class="navbar__brand-mark" aria-hidden="true">V</span>
          <span>{{ brand }}</span>
        </slot>
      </RouterLink>

      <nav v-if="links.length || $slots.links" class="navbar__nav" aria-label="Navegación principal">
        <slot name="links">
          <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="navbar__link">
            {{ link.label }}
          </RouterLink>
        </slot>
      </nav>

      <div class="navbar__actions">
        <slot name="actions">
          <RouterLink v-if="secondaryActionLabel && secondaryActionTo" :to="secondaryActionTo">
            <BaseButton variant="ghost" size="sm">
              {{ secondaryActionLabel }}
            </BaseButton>
          </RouterLink>
          <BaseButton
            v-else-if="secondaryActionLabel"
            variant="ghost"
            size="sm"
            @click="emit('secondary-action')"
          >
            {{ secondaryActionLabel }}
          </BaseButton>

          <RouterLink v-if="actionLabel && actionTo" :to="actionTo">
            <BaseButton variant="primary" size="sm">
              {{ actionLabel }}
            </BaseButton>
          </RouterLink>
          <BaseButton
            v-else-if="actionLabel"
            variant="primary"
            size="sm"
            @click="emit('action')"
          >
            {{ actionLabel }}
          </BaseButton>
        </slot>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
@use '../../styles/tokens' as *;

.navbar {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  min-height: var(--navbar-height);
  display: flex;
  align-items: center;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);

  &__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-block: var(--space-3);
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
    white-space: nowrap;
  }

  &__brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary);
    color: var(--color-text-on-primary);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-extrabold);
  }

  &__nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    order: 3;
    width: 100%;

    @include respond-to(md) {
      order: 2;
      width: auto;
      gap: var(--space-4);
    }
  }

  &__link {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-full);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);

    &:hover,
    &.router-link-active {
      background-color: var(--color-surface-subtle);
      color: var(--color-text);
    }
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    order: 2;

    @include respond-to(md) {
      order: 3;
    }
  }
}
</style>
