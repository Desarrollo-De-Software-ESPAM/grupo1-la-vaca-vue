<script setup lang="ts">
import { ref } from 'vue'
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

const mobileMenuOpen = ref(false)

function isAnchorLink(to: string): boolean {
  return to.startsWith('#')
}

function toggleMobileMenu(): void {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu(): void {
  mobileMenuOpen.value = false
}

function handleAction(): void {
  closeMobileMenu()
  emit('action')
}

function handleSecondaryAction(): void {
  closeMobileMenu()
  emit('secondary-action')
}
</script>

<template>
  <header class="navbar">
    <div class="container navbar__inner">
      <RouterLink :to="brandTo" class="navbar__brand" @click="closeMobileMenu">
        <slot name="brand">
          <img
            src="/favicon.svg"
            alt=""
            width="36"
            height="36"
            class="navbar__brand-logo"
            aria-hidden="true"
          />
          <span class="navbar__brand-text">{{ brand }}</span>
        </slot>
      </RouterLink>

      <button
        type="button"
        class="navbar__toggle"
        :aria-expanded="mobileMenuOpen"
        aria-controls="navbar-menu"
        :aria-label="mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'"
        @click="toggleMobileMenu"
      >
        <svg
          v-if="!mobileMenuOpen"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
        <svg
          v-else
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </svg>
      </button>

      <div id="navbar-menu" class="navbar__menu" :class="{ 'navbar__menu--open': mobileMenuOpen }">
        <nav
          v-if="links.length || $slots.links"
          class="navbar__nav"
          aria-label="Navegación principal"
        >
          <slot name="links">
            <template v-for="link in links" :key="link.to">
              <a
                v-if="isAnchorLink(link.to)"
                :href="link.to"
                class="navbar__link"
                @click="closeMobileMenu"
              >
                {{ link.label }}
              </a>
              <RouterLink v-else :to="link.to" class="navbar__link" @click="closeMobileMenu">
                {{ link.label }}
              </RouterLink>
            </template>
          </slot>
        </nav>

        <div class="navbar__actions">
          <slot name="actions">
            <RouterLink
              v-if="secondaryActionLabel && secondaryActionTo"
              :to="secondaryActionTo"
              class="navbar__action-link"
              @click="closeMobileMenu"
            >
              <BaseButton variant="outline" size="sm" block>
                {{ secondaryActionLabel }}
              </BaseButton>
            </RouterLink>
            <BaseButton
              v-else-if="secondaryActionLabel"
              variant="outline"
              size="sm"
              @click="handleSecondaryAction"
            >
              {{ secondaryActionLabel }}
            </BaseButton>

            <RouterLink
              v-if="actionLabel && actionTo"
              :to="actionTo"
              class="navbar__action-link"
              @click="closeMobileMenu"
            >
              <BaseButton variant="primary" size="sm" block>
                {{ actionLabel }}
              </BaseButton>
            </RouterLink>
            <BaseButton v-else-if="actionLabel" variant="primary" size="sm" @click="handleAction">
              {{ actionLabel }}
            </BaseButton>
          </slot>
        </div>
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
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
    white-space: nowrap;
  }

  &__brand-logo {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
  }

  &__toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    color: var(--color-text);
    background-color: var(--color-surface);
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);

    &:hover {
      background-color: var(--color-surface-subtle);
      border-color: var(--color-border-strong);
    }

    @include respond-to(md) {
      display: none;
    }
  }

  &__menu {
    display: none;
    width: 100%;
    flex-direction: column;
    gap: var(--space-4);
    padding-top: var(--space-3);
    padding-bottom: var(--space-2);
    border-top: 1px solid var(--color-border);

    &--open {
      display: flex;
    }

    @include respond-to(md) {
      display: flex;
      width: auto;
      flex: 1;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding: 0;
      border-top: none;
    }
  }

  &__nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);

    @include respond-to(md) {
      flex: 1;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
    }

    @include respond-to(lg) {
      gap: var(--space-4);
    }
  }

  &__link {
    display: flex;
    align-items: center;
    min-height: 44px;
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

    @include respond-to(md) {
      min-height: auto;
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);

    @include respond-to(md) {
      flex-direction: row;
      align-items: center;
      flex-shrink: 0;
    }
  }

  &__action-link {
    width: 100%;

    @include respond-to(md) {
      width: auto;
    }
  }
}
</style>
