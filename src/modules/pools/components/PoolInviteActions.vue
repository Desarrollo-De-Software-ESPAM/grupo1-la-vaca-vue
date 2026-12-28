<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton } from '@/design-system/atoms'

defineOptions({ name: 'PoolInviteActions' })

export interface PoolInviteActionsProps {
  /** Pool identifier used to build the shareable URL */
  poolId: string
  /** Pool display name used in the invite message */
  poolName: string
  /** Optional explicit invite URL override (e.g. future /join/:inviteCode) */
  inviteUrl?: string
}

const props = withDefaults(defineProps<PoolInviteActionsProps>(), {
  inviteUrl: undefined,
})

const copied = ref(false)
const copyError = ref('')

const shareUrl = computed(() => {
  if (props.inviteUrl) return props.inviteUrl
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/pools/${props.poolId}`
})

const inviteMessage = computed(
  () => `¡Únete a mi vaca "${props.poolName}" en La Vaca y aporta tu parte!\n${shareUrl.value}`,
)

const whatsappHref = computed(
  () => `https://wa.me/?text=${encodeURIComponent(inviteMessage.value)}`,
)

const mailtoHref = computed(() => {
  const subject = encodeURIComponent(`Invitación a la vaca: ${props.poolName}`)
  const body = encodeURIComponent(inviteMessage.value)
  return `mailto:?subject=${subject}&body=${body}`
})

async function handleCopyLink(): Promise<void> {
  copyError.value = ''
  copied.value = false

  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    copyError.value = 'No se pudo copiar automáticamente. Copia el enlace manualmente.'
    return
  }

  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
  } catch {
    copyError.value = 'No se pudo copiar el enlace. Intenta nuevamente.'
  }
}
</script>

<template>
  <section class="pool-invite" aria-labelledby="pool-invite-title">
    <div class="pool-invite__header">
      <h2 id="pool-invite-title" class="pool-invite__title">Invitar amigos</h2>
      <p class="pool-invite__subtitle">
        Comparte esta vaca por WhatsApp, correo o copiando el enlace directo.
      </p>
    </div>

    <div class="pool-invite__actions">
      <a
        :href="whatsappHref"
        target="_blank"
        rel="noopener noreferrer"
        class="pool-invite__link"
      >
        <BaseButton variant="primary" size="sm" block>Compartir por WhatsApp</BaseButton>
      </a>

      <a :href="mailtoHref" class="pool-invite__link">
        <BaseButton variant="outline" size="sm" block>Invitar por correo</BaseButton>
      </a>

      <BaseButton variant="ghost" size="sm" @click="handleCopyLink">
        {{ copied ? '¡Enlace copiado!' : 'Copiar enlace' }}
      </BaseButton>
    </div>

    <p v-if="copied" class="pool-invite__feedback pool-invite__feedback--success" role="status">
      Enlace copiado al portapapeles.
    </p>
    <p v-else-if="copyError" class="pool-invite__feedback pool-invite__feedback--error" role="alert">
      {{ copyError }}
    </p>
  </section>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.pool-invite {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  &__header {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);

    @include respond-to(md) {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }
  }

  &__link {
    width: 100%;

    @include respond-to(md) {
      width: auto;
    }
  }

  &__feedback {
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);

    &--success {
      color: var(--color-success);
    }

    &--error {
      color: var(--color-danger);
    }
  }
}
</style>
