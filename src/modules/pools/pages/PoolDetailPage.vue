<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import type { BaseBadgeProps } from '@/design-system/atoms/BaseBadge.vue'
import { ActionToolbar } from '@/design-system/molecules'
import { AppFooter, ConfirmDialog } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { currentUser } from '@/modules/auth/services/auth.service'
import type {
  Contribution,
  ContributionStatus,
} from '@/modules/contributions/models/contribution.model'
import {
  approveContribution,
  getContributionsByPool,
  rejectContribution,
} from '@/modules/contributions/services/contributions.service'
import { notify } from '@/shared/notifications'
import PoolInviteActions from '../components/PoolInviteActions.vue'
import PoolSummary from '../components/PoolSummary.vue'
import type { Pool, PoolMember } from '../models/pool.model'
import { closePool, getPoolById, getPoolMembers } from '../services/pools.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const STATUS_BADGE_MAP: Record<
  ContributionStatus,
  { label: string; variant: NonNullable<BaseBadgeProps['variant']> }
> = {
  pending: { label: 'Pendiente', variant: 'warning' },
  approved: { label: 'Aprobado', variant: 'success' },
  rejected: { label: 'Rechazado', variant: 'neutral' },
}

const pool = ref<Pool | undefined>(undefined)
const contributions = ref<Contribution[]>([])
const members = ref<PoolMember[]>([])
const loading = ref(true)
const errorMessage = ref('')
const reviewingId = ref<string | null>(null)
const closeDialogOpen = ref(false)
const closing = ref(false)

const isOwner = computed(() =>
  Boolean(pool.value?.ownerId && currentUser.value?.id === pool.value.ownerId),
)

const canManagePool = computed(() =>
  Boolean(pool.value && isOwner.value && pool.value.status !== 'closed'),
)

const inviteUrl = computed(() => {
  if (!pool.value?.inviteCode) return undefined
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/join/${pool.value.inviteCode}`
})

onMounted(async () => {
  const poolId = String(route.params.id ?? '')
  try {
    pool.value = await getPoolById(poolId)
    if (pool.value) {
      const [contribList, memberList] = await Promise.all([
        getContributionsByPool(poolId),
        getPoolMembers(poolId).catch(() => [] as PoolMember[]),
      ])
      contributions.value = contribList
      members.value = memberList
    }
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo cargar el detalle de la vaca.'
  } finally {
    loading.value = false
  }
})

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: pool.value?.currency === 'EUR' ? 'EUR' : 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function getStatusBadge(status: ContributionStatus) {
  return STATUS_BADGE_MAP[status]
}

function getMemberDisplayName(member: PoolMember): string {
  const fullName = `${member.firstName ?? ''} ${member.lastName ?? ''}`.trim()
  return fullName || member.email || 'Participante'
}

function getMemberContributionBadge(userId: string): {
  label: string
  variant: NonNullable<BaseBadgeProps['variant']>
} {
  const userContribs = contributions.value.filter((item) => item.userId === userId)
  const approvedTotal = userContribs
    .filter((item) => item.status === 'approved')
    .reduce((sum, item) => sum + item.amount, 0)

  if (approvedTotal > 0) {
    return { label: `Aportó ${formatAmount(approvedTotal)}`, variant: 'success' }
  }
  if (userContribs.some((item) => item.status === 'pending')) {
    return { label: 'Aporte pendiente', variant: 'warning' }
  }
  return { label: 'Sin aporte', variant: 'neutral' }
}

async function handleReview(contributionId: string, action: 'approve' | 'reject'): Promise<void> {
  if (reviewingId.value !== null || !pool.value) return
  reviewingId.value = contributionId

  try {
    const updated =
      action === 'approve'
        ? await approveContribution(contributionId)
        : await rejectContribution(contributionId)

    contributions.value = contributions.value.map((item) =>
      item.id === contributionId ? updated : item,
    )

    if (action === 'approve') {
      const refreshed = await getPoolById(pool.value.id)
      if (refreshed) {
        pool.value = refreshed
      }
      notify('success', 'Aporte aprobado correctamente.')
    } else {
      notify('info', 'Aporte rechazado.')
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No se pudo actualizar el estado del aporte.'
    notify('error', message)
  } finally {
    reviewingId.value = null
  }
}

function goBack(): void {
  router.push('/pools')
}

function goToContribute(): void {
  if (!pool.value) return
  router.push(`/pools/${pool.value.id}/contribute`)
}

function goToEdit(): void {
  if (!pool.value) return
  router.push(`/pools/${pool.value.id}/edit`)
}

function openCloseDialog(): void {
  if (!canManagePool.value) return
  closeDialogOpen.value = true
}

function closeCloseDialog(): void {
  if (closing.value) return
  closeDialogOpen.value = false
}

async function handleConfirmClose(): Promise<void> {
  if (!pool.value || closing.value) return
  closing.value = true
  try {
    const closed = await closePool(pool.value.id)
    pool.value = {
      ...closed,
      collectedAmount: pool.value.collectedAmount,
      contributionsCount: pool.value.contributionsCount,
    }
    closeDialogOpen.value = false
    notify('success', 'Vaca cerrada correctamente.')
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No se pudo cerrar la vaca.'
    notify('error', message)
  } finally {
    closing.value = false
  }
}
</script>

<template>
  <DashboardLayout>
    <template #navbar>
      <AuthNavbar :links="navLinks" />
    </template>

    <div class="pool-detail-page">
      <ActionToolbar aria-label="Acciones de la vaca">
        <template #leading>
          <BaseButton variant="ghost" size="sm" @click="goBack">
            ← Volver a mis vacas
          </BaseButton>
        </template>
        <template v-if="canManagePool" #trailing>
          <BaseButton variant="outline" size="sm" @click="goToEdit">
            Editar
          </BaseButton>
          <BaseButton variant="danger" size="sm" @click="openCloseDialog">
            Cerrar vaca
          </BaseButton>
        </template>
      </ActionToolbar>

      <p v-if="loading" class="text-secondary">Cargando detalle...</p>

      <p v-else-if="errorMessage" class="pool-detail-page__alert" role="alert">
        {{ errorMessage }}
      </p>

      <section v-else-if="!pool" class="pool-detail-page__empty">
        <h1>Vaca no encontrada</h1>
        <p class="text-secondary">No pudimos encontrar la vaca solicitada.</p>
        <BaseButton variant="primary" @click="goBack">Ir al listado</BaseButton>
      </section>

      <div v-else class="pool-detail-page__content">
        <div class="pool-detail-page__main">
          <PoolSummary :pool="pool">
            <template v-if="pool.status !== 'closed'" #actions>
              <BaseButton variant="primary" size="sm" @click="goToContribute">
                Registrar aporte
              </BaseButton>
            </template>
          </PoolSummary>

          <section class="pool-detail-page__contributions">
            <h2 class="pool-detail-page__section-title">Aportes recientes</h2>

            <p v-if="contributions.length === 0" class="text-secondary">
              Aún no hay aportes registrados en esta vaca.
            </p>

            <ul v-else class="pool-detail-page__list">
              <li
                v-for="item in contributions"
                :key="item.id"
                class="pool-detail-page__item"
              >
                <div class="pool-detail-page__item-info">
                  <span class="pool-detail-page__item-name">{{ item.contributorName }}</span>
                  <span class="pool-detail-page__item-amount">{{ formatAmount(item.amount) }}</span>
                  <BaseBadge :variant="getStatusBadge(item.status).variant">
                    {{ getStatusBadge(item.status).label }}
                  </BaseBadge>
                </div>

                <div
                  v-if="isOwner && item.status === 'pending'"
                  class="pool-detail-page__item-actions"
                >
                  <BaseButton
                    variant="primary"
                    size="sm"
                    :loading="reviewingId === item.id"
                    :disabled="reviewingId !== null"
                    @click="handleReview(item.id, 'approve')"
                  >
                    Aprobar
                  </BaseButton>
                  <BaseButton
                    variant="outline"
                    size="sm"
                    :disabled="reviewingId !== null"
                    @click="handleReview(item.id, 'reject')"
                  >
                    Rechazar
                  </BaseButton>
                </div>
              </li>
            </ul>
          </section>
        </div>

        <aside class="pool-detail-page__sidebar">
          <PoolInviteActions
            :pool-id="pool.id"
            :pool-name="pool.name"
            :invite-url="inviteUrl"
          />

          <section
            v-if="members.length > 0"
            class="pool-detail-page__contributions"
            aria-labelledby="pool-members-title"
          >
            <h2 id="pool-members-title" class="pool-detail-page__section-title">
              Miembros ({{ members.length }})
            </h2>

            <ul class="pool-detail-page__list">
              <li
                v-for="member in members"
                :key="member.id"
                class="pool-detail-page__item"
              >
                <div class="pool-detail-page__item-info">
                  <span class="pool-detail-page__item-name">{{
                    getMemberDisplayName(member)
                  }}</span>
                  <BaseBadge :variant="member.role === 'owner' ? 'primary' : 'info'">
                    {{ member.role === 'owner' ? 'Creador' : 'Miembro' }}
                  </BaseBadge>
                </div>
                <BaseBadge :variant="getMemberContributionBadge(member.userId).variant">
                  {{ getMemberContributionBadge(member.userId).label }}
                </BaseBadge>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>

    <ConfirmDialog
      :open="closeDialogOpen"
      title="Cerrar vaca"
      :message="`¿Estás seguro de que deseas cerrar «${pool?.name ?? ''}»? Ya no se podrán editar sus datos ni recibir nuevos aportes.`"
      confirm-label="Cerrar vaca"
      cancel-label="Cancelar"
      :loading="closing"
      destructive
      @confirm="handleConfirmClose"
      @cancel="closeCloseDialog"
    />

    <template #footer>
      <AppFooter hide-login-link />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
.pool-detail-page {
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding-block: var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  &__alert {
    padding: var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-soft);
    color: var(--color-danger);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
    padding: var(--space-8);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  &__content {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);
    align-items: start;
  }

  &__main,
  &__sidebar {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    min-width: 0;
  }

  &__contributions {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  &__section-title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    list-style: none;
    padding: 0;
    margin: 0;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-subtle);
  }

  &__item-info {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
  }

  &__item-name {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
  }

  &__item-amount {
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__item-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
}

@media (min-width: 640px) {
  .pool-detail-page {
    &__item {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }
}

@media (min-width: 960px) {
  .pool-detail-page {
    &__content {
      grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
    }
  }
}
</style>
