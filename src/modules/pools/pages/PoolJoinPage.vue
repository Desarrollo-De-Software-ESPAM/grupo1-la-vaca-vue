<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { AppFooter } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { ApiError } from '@/shared/http-client'
import { notify } from '@/shared/notifications'
import { joinPoolByInviteCode } from '../services/pools.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const inviteCode = computed(() => String(route.params.inviteCode ?? '').trim())
const joining = ref(false)
const errorMessage = ref('')

function resolveJoinError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 404) {
      return 'El enlace de invitación no es válido o la vaca no existe.'
    }
    if (err.status === 409) {
      return 'Ya eres miembro de esta vaca.'
    }
    if (err.status === 400) {
      return 'Esta vaca ya no está abierta para nuevos miembros.'
    }
    return err.message
  }
  return err instanceof Error ? err.message : 'No se pudo completar la unión a la vaca.'
}

async function handleJoin(): Promise<void> {
  if (!inviteCode.value || joining.value) return
  joining.value = true
  errorMessage.value = ''

  try {
    const joinedPool = await joinPoolByInviteCode(inviteCode.value)
    notify('success', `¡Te uniste a "${joinedPool.name}"!`)
    await router.push(`/pools/${joinedPool.id}`)
  } catch (err) {
    errorMessage.value = resolveJoinError(err)
  } finally {
    joining.value = false
  }
}

function goToPools(): void {
  router.push('/pools')
}
</script>

<template>
  <DashboardLayout>
    <template #navbar>
      <AuthNavbar :links="navLinks" />
    </template>

    <div class="pool-join-page">
      <section class="pool-join-page__card" aria-labelledby="pool-join-title">
        <h1 id="pool-join-title" class="pool-join-page__title">Unirme a una vaca</h1>
        <p class="pool-join-page__subtitle">
          Has sido invitado a participar en una vaca con el código:
        </p>

        <p class="pool-join-page__code">{{ inviteCode || '—' }}</p>

        <p v-if="errorMessage" class="pool-join-page__alert" role="alert">
          {{ errorMessage }}
        </p>

        <div class="pool-join-page__actions">
          <BaseButton
            variant="primary"
            :loading="joining"
            :disabled="!inviteCode"
            @click="handleJoin"
          >
            Confirmar y unirme
          </BaseButton>
          <BaseButton variant="outline" @click="goToPools">
            Ir a mis vacas
          </BaseButton>
        </div>
      </section>
    </div>

    <template #footer>
      <AppFooter hide-login-link />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
.pool-join-page {
  width: 100%;
  max-width: 560px;
  margin-inline: auto;
  padding-block: var(--space-8);

  &__card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
    padding: var(--space-8);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
  }

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__code {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-surface-subtle);
    border: 1px solid var(--color-border);
    font-family: monospace;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
    word-break: break-all;
  }

  &__alert {
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-soft);
    color: var(--color-danger);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
}
</style>
