<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import PoolSummary from '../components/PoolSummary.vue'
import type { Pool } from '../models/pool.model'
import { getPools } from '../services/pools.service'

const router = useRouter()
const pools = ref<Pool[]>([])

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

onMounted(async () => {
  pools.value = await getPools()
})

function goToCreate(): void {
  router.push('/pools/new')
}

function goToDetail(poolId: string): void {
  router.push(`/pools/${poolId}`)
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

    <div class="pool-list-page">
      <header class="pool-list-page__header">
        <div class="pool-list-page__intro">
          <BaseBadge variant="info">⚡ Diseñado para universitarios</BaseBadge>
          <h1 class="pool-list-page__title">Mis vacas</h1>
          <p class="pool-list-page__subtitle">
            Junta dinero para el proyecto, la pizza o el paseo sin dramas ni cuentas en servilletas.
          </p>
        </div>

        <BaseButton variant="primary" size="lg" @click="goToCreate">
          Iniciar una vaca
        </BaseButton>
      </header>

      <section class="pool-list-page__grid" aria-label="Listado de vacas">
        <PoolSummary v-for="pool in pools" :key="pool.id" :pool="pool">
          <template #actions>
            <BaseButton variant="outline" size="sm" @click="goToDetail(pool.id)">
              Ver detalle
            </BaseButton>
          </template>
        </PoolSummary>
      </section>
    </div>

    <template #footer>
      <AppFooter />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.pool-list-page {
  padding-block: var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-8);

  &__header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-6);

    @include respond-to(md) {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
    }
  }

  &__intro {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
    max-width: 600px;
  }

  &__title {
    font-size: var(--font-size-display);
    font-weight: var(--font-weight-extrabold);
    line-height: var(--line-height-tight);
    color: var(--color-text);
  }

  &__subtitle {
    font-size: var(--font-size-lg);
    color: var(--color-text-secondary);
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);

    @include respond-to(md) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include respond-to(lg) {
      grid-template-columns: repeat(3, 1fr);
    }
  }
}
</style>
