<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { notify } from '@/shared/notifications'
import EmojiPicker from '../components/EmojiPicker.vue'
import type { GoalCurrency } from '../models/pool.model'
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
  currency: 'USD' as GoalCurrency,
  deadline: '',
  emoji: '🐄',
})

const errors = reactive({
  name: '',
  description: '',
  goalAmount: '',
  deadline: '',
})

const submitting = ref(false)
const errorMessage = ref('')

const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)
const minDeadline = tomorrow.toISOString().split('T')[0]

function validate(): boolean {
  const name = form.name.trim()
  if (!name) {
    errors.name = 'Ingresa un nombre para la vaca.'
  } else if (name.length < 3) {
    errors.name = 'El nombre debe tener al menos 3 caracteres.'
  } else {
    errors.name = ''
  }

  errors.description = form.description.trim() ? '' : 'Describe brevemente el objetivo.'

  const numericGoal = Number(form.goalAmount)
  errors.goalAmount =
    Number.isFinite(numericGoal) && numericGoal > 0 ? '' : 'La meta debe ser mayor a 0.'

  if (!form.deadline) {
    errors.deadline = 'Selecciona una fecha límite.'
  } else if (new Date(form.deadline).getTime() <= Date.now()) {
    errors.deadline = 'La fecha límite debe ser futura.'
  } else {
    errors.deadline = ''
  }

  return !errors.name && !errors.description && !errors.goalAmount && !errors.deadline
}

async function handleSubmit(): Promise<void> {
  if (!validate()) return

  submitting.value = true
  errorMessage.value = ''

  try {
    const created = await createPool({
      name: form.name,
      description: form.description,
      goalAmount: Number(form.goalAmount),
      currency: form.currency,
      deadline: form.deadline,
      emoji: form.emoji,
    })
    notify('success', `Vaca "${created.name}" creada correctamente.`)
    await router.push(`/pools/${created.id}`)
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo crear la vaca. Intenta nuevamente.'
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
      <AuthNavbar :links="navLinks" />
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
          <p v-if="errorMessage" class="pool-create-page__alert pool-create-page__full" role="alert">
            {{ errorMessage }}
          </p>

          <FormField
            id="pool-name"
            v-model="form.name"
            label="Nombre de la vaca"
            placeholder="Ej. Pizza de viernes de estudio"
            :error="errors.name"
            required
          />

          <FormField
            id="pool-goal"
            v-model="form.goalAmount"
            label="Meta"
            type="number"
            placeholder="50"
            :error="errors.goalAmount"
            required
          />

          <div class="pool-create-page__field">
            <label for="pool-currency" class="pool-create-page__label">Moneda</label>
            <select id="pool-currency" v-model="form.currency" class="pool-create-page__select">
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="COP">COP ($)</option>
              <option value="MX">MX ($)</option>
            </select>
          </div>

          <FormField
            id="pool-deadline"
            v-model="form.deadline"
            label="Fecha límite"
            type="date"
            :min="minDeadline"
            :error="errors.deadline"
            required
          />

          <div class="pool-create-page__field">
            <label for="pool-emoji" class="pool-create-page__label">Ícono (opcional)</label>
            <EmojiPicker id="pool-emoji" v-model="form.emoji" />
          </div>

          <div class="pool-create-page__full">
            <FormField
              id="pool-description"
              v-model="form.description"
              label="Descripción"
              placeholder="¿Para qué se juntará el dinero?"
              :error="errors.description"
              required
            />
          </div>

          <div class="pool-create-page__actions pool-create-page__full">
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
      <AppFooter hide-login-link />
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
    max-width: 720px;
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
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);

    @include respond-to(md) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__full {
    @include respond-to(md) {
      grid-column: 1 / -1;
    }
  }

  &__alert {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-soft);
    color: var(--color-danger);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
  }

  &__select {
    width: 100%;
    min-height: 2.75rem;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--font-size-sm);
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
