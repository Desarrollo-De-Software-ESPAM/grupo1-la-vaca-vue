<script setup lang="ts">
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'

defineOptions({ name: 'ErrorFallbackPage' })

export interface ErrorFallbackPageProps {
  message?: string
}

withDefaults(defineProps<ErrorFallbackPageProps>(), {
  message: 'Ocurrió un error inesperado al cargar esta sección. Intenta nuevamente.',
})

const emit = defineEmits<{
  retry: []
  home: []
}>()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Proyectos', to: '/pools' },
  { label: 'Ingresar', to: '/login' },
]
</script>

<template>
  <DashboardLayout>
    <template #navbar>
      <Navbar
        brand="La Vaca"
        brand-to="/"
        :links="navLinks"
        secondary-action-label="Ingresar"
        secondary-action-to="/login"
        action-label="Crear Vaca"
        action-to="/pools/new"
      />
    </template>

    <section class="error-fallback" role="alert" aria-labelledby="error-fallback-title">
      <BaseBadge variant="warning">Error inesperado</BaseBadge>
      <h1 id="error-fallback-title" class="error-fallback__title">Algo salió mal</h1>
      <p class="error-fallback__message">{{ message }}</p>
      <div class="error-fallback__actions">
        <BaseButton variant="primary" @click="emit('retry')">Reintentar</BaseButton>
        <BaseButton variant="outline" @click="emit('home')">Volver al inicio</BaseButton>
      </div>
    </section>

    <template #footer>
      <AppFooter />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
.error-fallback {
  width: 100%;
  max-width: 560px;
  margin-inline: auto;
  padding: var(--space-8) var(--space-6);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-4);

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
  }

  &__message {
    font-size: var(--font-size-base);
    color: var(--color-text-secondary);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
    padding-top: var(--space-2);
  }
}
</style>
