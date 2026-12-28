<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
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

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && mobileMenuOpen.value) {
    closeMobileMenu()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header class="navbar">
    <div
      class="navbar__backdrop"
      :class="{ 'navbar__backdrop--open': mobileMenuOpen }"
      aria-hidden="true"
      @click="closeMobileMenu"
    />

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
        :class="{ 'navbar__toggle--open': mobileMenuOpen }"
        :aria-expanded="mobileMenuOpen"
        aria-controls="navbar-menu"
        :aria-label="mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'"
        @click="toggleMobileMenu"
      >
        <span class="navbar__toggle-line" aria-hidden="true" />
        <span class="navbar__toggle-line" aria-hidden="true" />
        <span class="navbar__toggle-line" aria-hidden="true" />
      </button>

      <div
        id="navbar-menu"
        class="navbar__menu"
        :class="{ 'navbar__menu--open': mobileMenuOpen }"
      >
        <nav
          v-if="links.length || $slots.links"
          class="navbar__nav"
          aria-label="Navegación principal"
        >
          <slot name="links">
            <template v-for="(link, index) in links" :key="link.to">
              <a
                v-if="isAnchorLink(link.to)"
                :href="link.to"
                class="navbar__link"
                :style="{ '--item-index': index }"
                @click="closeMobileMenu"
              >
                {{ link.label }}
              </a>
              <RouterLink
                v-else
                :to="link.to"
                class="navbar__link"
                :style="{ '--item-index': index }"
                @click="closeMobileMenu"
              >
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

  &__backdrop {
    position: fixed;
    inset: 0;
    z-index: -1;
    background-color: rgba(22, 30, 46, 0.22);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      opacity 260ms cubic-bezier(0.32, 0.72, 0, 1),
      visibility 0ms linear 260ms;

    &--open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition:
        opacity 300ms cubic-bezier(0.32, 0.72, 0, 1),
        visibility 0ms linear 0ms;
    }

    @include respond-to(md) {
      display: none;
    }
  }

  &__inner {
    position: relative;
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
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    color: var(--color-text);
    background-color: var(--color-surface);
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 160ms cubic-bezier(0.32, 0.72, 0, 1);

    &:hover {
      background-color: var(--color-surface-subtle);
      border-color: var(--color-border-strong);
    }

    &:active {
      transform: scale(0.93);
    }

    &-line {
      display: block;
      width: 20px;
      height: 2px;
      border-radius: var(--radius-full);
      background-color: currentColor;
      transform-origin: center;
      transition:
        transform 320ms cubic-bezier(0.32, 0.72, 0, 1),
        opacity 180ms ease;
    }

    &--open {
      .navbar__toggle-line:nth-child(1) {
        transform: translateY(7px) rotate(45deg);
      }

      .navbar__toggle-line:nth-child(2) {
        opacity: 0;
        transform: scaleX(0.4);
      }

      .navbar__toggle-line:nth-child(3) {
        transform: translateY(-7px) rotate(-45deg);
      }
    }

    @include respond-to(md) {
      display: none;
    }
  }

  // Fluid GPU-composited menu (only transform + opacity — zero clip-path repaint jank)
  &__menu {
    position: absolute;
    top: calc(100% + var(--space-2));
    left: var(--space-3);
    right: var(--space-3);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-4);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-lg);
    transform-origin: calc(100% - 24px) top;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translate3d(0, -10px, 0) scale(0.88);
    transition:
      transform 240ms cubic-bezier(0.4, 0, 1, 1),
      opacity 180ms ease,
      visibility 0ms linear 240ms;

    &--open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translate3d(0, 0, 0) scale(1);
      transition:
        transform 360ms cubic-bezier(0.32, 0.72, 0, 1),
        opacity 220ms cubic-bezier(0.32, 0.72, 0, 1),
        visibility 0ms linear 0ms;

      .navbar__link,
      .navbar__actions {
        opacity: 1;
        transform: translate3d(0, 0, 0);
        transition:
          transform 320ms cubic-bezier(0.32, 0.72, 0, 1),
          opacity 240ms ease,
          background-color var(--transition-fast),
          color var(--transition-fast);
        transition-delay: calc(40ms + var(--item-index, 0) * 32ms);
      }
    }

    @include respond-to(md) {
      position: static;
      display: flex;
      width: auto;
      flex: 1;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding: 0;
      background-color: transparent;
      border: none;
      border-radius: 0;
      box-shadow: none;
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: none;
      transition: none;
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
    opacity: 0;
    transform: translate3d(0, -6px, 0);
    transition:
      opacity 140ms ease,
      transform 140ms ease,
      background-color var(--transition-fast),
      color var(--transition-fast);

    &:hover,
    &.router-link-active {
      background-color: var(--color-surface-subtle);
      color: var(--color-text);
    }

    @include respond-to(md) {
      min-height: auto;
      opacity: 1;
      transform: none;
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    opacity: 0;
    transform: translate3d(0, -6px, 0);
    transition:
      opacity 140ms ease,
      transform 140ms ease;

    @include respond-to(md) {
      flex-direction: row;
      align-items: center;
      flex-shrink: 0;
      margin-left: auto;
      opacity: 1;
      transform: none;
      transition: none;
    }
  }

  &__action-link {
    width: 100%;

    @include respond-to(md) {
      width: auto;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .navbar__backdrop,
  .navbar__menu,
  .navbar__link,
  .navbar__actions,
  .navbar__toggle,
  .navbar__toggle-line {
    transition: none !important;
  }
}
</style>
