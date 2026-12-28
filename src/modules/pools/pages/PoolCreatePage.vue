<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import { createPool } from '../services/pools.service'

const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const form = reactive({
  name: '',
  description: '',
  goalAmount: '',
  emoji: '🐄',
})

const errors = reactive({
  name: '',
  description: '',
  goalAmount: '',
})

const submitting = ref(false)

function validate(): boolean {
  errors.name = form.name.trim() ? '' : 'Ingresa un nombre para la vaca.'
  errors.description = form.description.trim() ? '' : 'Describe brevemente el objetivo.'

  const numericGoal = Number(form.goalAmount)
  errors.goalAmount =
    Number.isFinite(numericGoal) && numericGoal > 0 ? '' : 'La meta debe ser mayor a 0.'

  return !errors.name && !errors.description && !errors.goalAmount
}

async function handleSubmit(): Promise<void> {
  if (!validate()) return

  submitting.value = true
  try {
    const created = await createPool({
      name: form.name,
      description: form.description,
      goalAmount: Number(form.goalAmount),
      emoji: form.emoji,
    })
    router.push(`/pools/${created.id}`)
  } finally {
    submitting.value = false
  }
}

function goBack(): void {
  router.push('/pools')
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

    <div class="pool-create-page">
      <div class="pool-create-page__top">
        <BaseButton variant="ghost" size="sm" @click="goBack">
          ← Volver a mis vacas
        </BaseButton>
      </div>

      <section class="pool-create-page__card">
        <header class="pool-create-page__header">
          <h1 class="pool-create-page__title">Crear nueva vaca</h1>
          <p class="pool-create-page__subtitle">
            Dale un nombre, define la meta y empieza a recibir aportes de tu grupo.
          </p>
        </header>

        <form class="pool-create-page__form" novalidate @submit.prevent="handleSubmit">
          <FormField
            id="pool-name"
            v-model="form.name"
            label="Nombre de la vaca"
            placeholder="Ej. Pizza de viernes de estudio"
            :error="errors.name"
            required
          />

          <FormField
            id="pool-description"
            v-model="form.description"
            label="Descripción"
            placeholder="¿Para qué se juntará el dinero?"
            :error="errors.description"
            required
          />

          <FormField
            id="pool-goal"
            v-model="form.goalAmount"
            label="Meta ($ USD)"
            type="number"
            placeholder="50"
            :error="errors.goalAmount"
            required
          />

          <div class="pool-create-page__actions">
            <BaseButton variant="outline" type="button" @click="goBack">
              Cancelar
            </BaseButton>
            <BaseButton variant="primary" type="submit" :loading="submitting">
              Crear Vaca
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

.pool-create-page {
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
