<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AppFooter' })

export interface FooterLink {
  label: string
  to: string
}

export interface AppFooterProps {
  brandText?: string
  links?: FooterLink[]
  hideLoginLink?: boolean
}

const props = withDefaults(defineProps<AppFooterProps>(), {
  brandText: 'La Vaca · Cuentas claras para tu grupo',
  links: () => [
    { label: 'Inicio', to: '/' },
    { label: 'Proyectos', to: '/pools' },
    { label: 'Ingresar', to: '/login' },
  ],
  hideLoginLink: false,
})

const visibleLinks = computed(() =>
  props.hideLoginLink ? props.links.filter((link) => link.to !== '/login') : props.links,
)
</script>

<template>
  <footer class="app-footer">
    <div class="container app-footer__inner">
      <span class="app-footer__brand">{{ brandText }}</span>

      <nav v-if="visibleLinks.length" class="app-footer__links" aria-label="Navegación de pie de página">
        <RouterLink
          v-for="link in visibleLinks"
          :key="link.to"
          :to="link.to"
          class="app-footer__link"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.app-footer {
  width: 100%;
  padding-block: var(--space-6);
  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface);

  &__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__brand {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
  }

  &__links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }

  &__link {
    transition: color var(--transition-fast);

    &:hover {
      color: var(--color-text);
      text-decoration: underline;
    }
  }
}
</style>
