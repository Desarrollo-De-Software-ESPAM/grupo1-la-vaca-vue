<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { currentUser } from '@/modules/auth/services/auth.service'
import { notify } from '@/shared/notifications'
import EmojiPicker from '../components/EmojiPicker.vue'
import type { Pool } from '../models/pool.model'
import { getPoolById, updatePool } from '../services/pools.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const pool = ref<Pool | undefined>(undefined)
const loading = ref(true)
const submitting = ref(false)
const errorMessage = ref('')

const form = reactive({
  name: '',
  description: '',
  goalAmount: '',
  deadline: '',
  emoji: '🐄',
})

const errors = reactive({
  name: '',
  description: '',
  goalAmount: '',
  deadline: '',
})

const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)
const minDeadline = tomorrow.toISOString().split('T')[0]

const isEditable = computed(() => {
  if (!pool.value) return false
  const isOwner = Boolean(pool.value.ownerId && currentUser.value?.id === pool.value.ownerId)
  return isOwner && pool.value.status !== 'closed'
})

function formatDateInput(isoDate?: string): string {
  if (!isoDate) return ''
  return isoDate.split('T')[0] ?? ''
}

onMounted(async () => {
  const poolId = String(route.params.id ?? '')
  try {
    const loaded = await getPoolById(poolId)
    if (loaded) {
      pool.value = loaded
      form.name = loaded.name
      form.description = loaded.description
      form.goalAmount = String(loaded.goalAmount)
      form.deadline = formatDateInput(loaded.deadline)
      form.emoji = loaded.emoji ?? '🐄'
    }
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo cargar la vaca para editar.'
  } finally {
    loading.value = false
  }
})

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
  const minCollected = pool.value?.collectedAmount ?? 0
  if (!Number.isFinite(numericGoal) || numericGoal <= 0) {
    errors.goalAmount = 'La meta debe ser mayor a 0.'
  } else if (numericGoal < minCollected) {
    errors.goalAmount = `La meta no puede ser menor a lo ya recaudado (${minCollected}).`
  } else {
    errors.goalAmount = ''
  }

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
  if (!pool.value || !validate()) return

  submitting.value = true
  errorMessage.value = ''

  try {
    const updated = await updatePool(pool.value.id, {
      name: form.name,
      description: form.description,
      goalAmount: Number(form.goalAmount),
      deadline: form.deadline,
      emoji: form.emoji,
    })
    notify('success', `Vaca "${updated.name}" actualizada correctamente.`)
    await router.push(`/pools/${updated.id}`)
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudieron guardar los cambios.'
  } finally {
    submitting.value = false
  }
}

function goBack(): void {
  if (pool.value) {
    router.push(`/pools/${pool.value.id}`)
    return
  }
  router.push('/pools')
}
</script>

<template>
  <DashboardLayout>
    <template #navbar>
      <AuthNavbar :links="navLinks" />
    </template>

    <div class="pool-edit-page">
      <div class="pool-edit-page__top">
        <BaseButton variant="ghost" size="sm" @click="goBack">
          ← Volver
        </BaseButton>
      </div>

      <p v-if="loading" class="text-secondary">Cargando vaca...</p>

      <section v-else-if="!pool" class="pool-edit-page__card">
        <h1 class="pool-edit-page__title">Vaca no encontrada</h1>
        <p class="pool-edit-page__subtitle">No pudimos encontrar la vaca que intentas editar.</p>
        <BaseButton variant="primary" @click="goBack">Ir a mis vacas</BaseButton>
      </section>

      <section v-else-if="!isEditable" class="pool-edit-page__card">
        <h1 class="pool-edit-page__title">No puedes editar esta vaca</h1>
        <p class="pool-edit-page__subtitle">
          Solo el creador puede editar una vaca mientras esté abierta.
        </p>
        <BaseButton variant="primary" @click="goBack">Volver al detalle</BaseButton>
      </section>

      <section v-else class="pool-edit-page__card">
        <header class="pool-edit-page__header">
          <h1 class="pool-edit-page__title">Editar vaca</h1>
          <p class="pool-edit-page__subtitle">
            Actualiza los datos de tu vaca. El enlace de invitación y la moneda se mantienen igual.
          </p>
        </header>

        <form class="pool-edit-page__form" novalidate @submit.prevent="handleSubmit">
          <p v-if="errorMessage" class="pool-edit-page__alert pool-edit-page__full" role="alert">
            {{ errorMessage }}
          </p>

          <FormField
            id="edit-pool-name"
            v-model="form.name"
            label="Nombre de la vaca"
            placeholder="Ej. Paseo de fin de año"
            :error="errors.name"
            required
          />

          <FormField
            id="edit-pool-goal"
            v-model="form.goalAmount"
            label="Meta"
            type="number"
            placeholder="50"
            :error="errors.goalAmount"
            required
          />

          <FormField
            id="edit-pool-deadline"
            v-model="form.deadline"
            label="Fecha límite"
            type="date"
            :min="minDeadline"
            :error="errors.deadline"
            required
          />

          <div class="pool-edit-page__field">
            <label for="edit-pool-emoji" class="pool-edit-page__label">Ícono (opcional)</label>
            <EmojiPicker id="edit-pool-emoji" v-model="form.emoji" />
          </div>

          <div class="pool-edit-page__full">
            <FormField
              id="edit-pool-description"
              v-model="form.description"
              label="Descripción"
              placeholder="¿Para qué se juntará el dinero?"
              :error="errors.description"
              required
            />
          </div>

          <div class="pool-edit-page__actions pool-edit-page__full">
            <BaseButton variant="outline" type="button" @click="goBack">
              Cancelar
            </BaseButton>
            <BaseButton variant="primary" type="submit" :loading="submitting">
              Guardar cambios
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

.pool-edit-page {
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

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-3);
    padding-top: var(--space-2);
  }
}
</style>
