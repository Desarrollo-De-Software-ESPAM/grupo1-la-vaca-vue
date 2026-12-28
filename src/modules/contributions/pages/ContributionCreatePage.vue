<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import type { Pool } from '@/modules/pools/models/pool.model'
import { getPoolById } from '@/modules/pools/services/pools.service'
import { createContribution } from '../services/contributions.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const poolId = String(route.params.id ?? '')
const pool = ref<Pool | undefined>(undefined)

const form = reactive({
  contributorName: '',
  amount: '',
  note: '',
})

const errors = reactive({
  contributorName: '',
  amount: '',
})

const submitting = ref(false)

onMounted(async () => {
  pool.value = await getPoolById(poolId)
})

function validate(): boolean {
  errors.contributorName = form.contributorName.trim()
    ? ''
    : 'Ingresa el nombre de quien aporta.'

  const numericAmount = Number(form.amount)
  errors.amount =
    Number.isFinite(numericAmount) && numericAmount > 0 ? '' : 'El monto debe ser mayor a 0.'

  return !errors.contributorName && !errors.amount
}

async function handleSubmit(): Promise<void> {
  if (!validate()) return

  submitting.value = true
  try {
    await createContribution({
      poolId,
      contributorName: form.contributorName,
      amount: Number(form.amount),
      note: form.note,
    })
    router.push(`/pools/${poolId}`)
  } finally {
    submitting.value = false
  }
}

function goBack(): void {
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

    <div class="contribution-create-page">
      <div class="contribution-create-page__top">
        <BaseButton variant="ghost" size="sm" @click="goBack">
          ← Volver a la vaca
        </BaseButton>
      </div>

      <section class="contribution-create-page__card">
        <header class="contribution-create-page__header">
          <h1 class="contribution-create-page__title">Registrar aporte</h1>
          <p class="contribution-create-page__subtitle">
            {{ pool ? `Aportando a: ${pool.name}` : 'Ingresa los datos del aporte.' }}
          </p>
        </header>

        <form class="contribution-create-page__form" novalidate @submit.prevent="handleSubmit">
          <FormField
            id="contributor-name"
            v-model="form.contributorName"
            label="Tu nombre"
            placeholder="Ej. Mateo"
            :error="errors.contributorName"
            required
          />

          <FormField
            id="contribution-amount"
            v-model="form.amount"
            label="Monto ($ USD)"
            type="number"
            placeholder="10"
            :error="errors.amount"
            required
          />

          <FormField
            id="contribution-note"
            v-model="form.note"
            label="Nota (opcional)"
            placeholder="Ej. Transferencia Banco Pichincha"
          />

          <div class="contribution-create-page__actions">
            <BaseButton variant="outline" type="button" @click="goBack">
              Cancelar
            </BaseButton>
            <BaseButton variant="primary" type="submit" :loading="submitting">
              Confirmar aporte
            </BaseButton>
          </div>
        </form>
      </section>
    </div>

    <template #footer>
      <AppFooter />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.contribution-create-page {
  width: 100%;
  max-width: 600px;
  margin-inline: auto;
  padding-block: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  @include respond-to(md) {
    padding-block: var(--space-8);
  }

  &__card {
    padding: var(--space-5);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);

    @include respond-to(md) {
      padding: var(--space-8);
    }
  }

  &__header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
  }

  &__subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-3);
    padding-top: var(--space-2);
  }
}
</style>
