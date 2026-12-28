<script setup lang="ts">
import { useRouter } from 'vue-router'
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'

defineOptions({ name: 'NotFoundPage' })

const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Proyectos', to: '/pools' },
  { label: 'Ingresar', to: '/login' },
]

function goHome(): void {
  void router.push('/')
}

function goPools(): void {
  void router.push('/pools')
}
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

    <section class="error-page" aria-labelledby="not-found-title">
      <BaseBadge variant="warning">Error 404</BaseBadge>
      <h1 id="not-found-title" class="error-page__title">Página no encontrada</h1>
      <p class="error-page__message">
        La ruta que buscas no existe o fue movida. Vuelve al inicio para seguir gestionando tus
        vacas.
      </p>
      <div class="error-page__actions">
        <BaseButton variant="primary" @click="goHome">Volver al inicio</BaseButton>
        <BaseButton variant="outline" @click="goPools">Ver mis vacas</BaseButton>
      </div>
    </section>

    <template #footer>
      <AppFooter />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
.error-page {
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
