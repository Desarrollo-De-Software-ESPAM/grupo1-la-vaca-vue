<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { isAuthenticated, verifyEmail } from '../services/auth.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Ingresar', to: '/login' },
]

const token = computed(() => String(route.query.token ?? '').trim())
const status = ref<'loading' | 'success' | 'error'>('loading')
const message = ref('')

onMounted(async () => {
  if (!token.value) {
    status.value = 'error'
    message.value = 'El enlace de confirmación no contiene un token válido.'
    return
  }

  try {
    await verifyEmail(token.value)
    status.value = 'success'
    message.value = 'Tu correo electrónico fue confirmado correctamente.'
  } catch (err) {
    status.value = 'error'
    message.value =
      err instanceof Error
        ? err.message
        : 'El enlace de confirmación no es válido o ya expiró.'
  }
})

function handleContinue(): void {
  void router.push(isAuthenticated.value ? '/profile' : '/login')
}
</script>

<template>
  <AuthLayout
    title="Confirmar correo"
    subtitle="Estamos validando tu dirección de correo electrónico."
  >
    <template #header>
      <Navbar
        brand="La Vaca"
        brand-to="/"
        :links="navLinks"
        secondary-action-label="Ingresar"
        secondary-action-to="/login"
        action-label="Crear cuenta"
        action-to="/register"
      />
    </template>

    <div class="confirm-email">
      <p v-if="status === 'loading'" class="confirm-email__status" role="status">
        Verificando tu correo...
      </p>

      <p
        v-else-if="status === 'success'"
        class="confirm-email__alert confirm-email__alert--success"
        role="status"
      >
        {{ message }}
      </p>

      <p v-else class="confirm-email__alert confirm-email__alert--error" role="alert">
        {{ message }}
      </p>

      <BaseButton
        v-if="status !== 'loading'"
        variant="primary"
        block
        @click="handleContinue"
      >
        {{ isAuthenticated ? 'Ir a mi perfil' : 'Iniciar sesión' }}
      </BaseButton>
    </div>

    <template #page-footer>
      <AppFooter />
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
.confirm-email {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__status {
    text-align: center;
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
  }

  &__alert {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);

    &--success {
      background-color: var(--color-success-soft);
      color: var(--color-success-text);
    }

    &--error {
      background-color: var(--color-danger-soft);
      color: var(--color-danger);
    }
  }
}
</style>
