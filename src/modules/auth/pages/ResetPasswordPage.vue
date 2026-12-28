<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { notify } from '@/shared/notifications'
import { confirmPasswordReset } from '../services/auth.service'

const route = useRoute()
const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Ingresar', to: '/login' },
]

const token = computed(() => String(route.query.token ?? '').trim())
const password = ref('')
const confirmPassword = ref('')
const passwordError = ref('')
const errorMessage = ref('')
const submitting = ref(false)

async function handleSubmit(): Promise<void> {
  passwordError.value = ''
  errorMessage.value = ''

  if (!token.value) {
    errorMessage.value = 'El enlace de recuperación no contiene un token válido.'
    return
  }

  if (password.value.length < 8) {
    passwordError.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }

  if (password.value !== confirmPassword.value) {
    passwordError.value = 'Las contraseñas no coinciden.'
    return
  }

  submitting.value = true
  try {
    await confirmPasswordReset(token.value, password.value)
    notify('success', 'Contraseña actualizada. Ya puedes iniciar sesión.')
    await router.push('/login')
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'El enlace no es válido o ya expiró.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthLayout
    title="Nueva contraseña"
    subtitle="Elige una nueva contraseña segura para acceder a tu cuenta."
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

    <form class="reset-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="reset-form__alert" role="alert">
        {{ errorMessage }}
      </p>

      <FormField
        id="reset-password"
        v-model="password"
        label="Nueva contraseña"
        type="password"
        placeholder="Mínimo 8 caracteres"
        :error="passwordError"
        required
      />

      <FormField
        id="reset-password-confirm"
        v-model="confirmPassword"
        label="Confirmar contraseña"
        type="password"
        placeholder="Repite la contraseña"
        required
      />

      <BaseButton variant="primary" type="submit" :loading="submitting" block>
        Actualizar contraseña
      </BaseButton>
    </form>

    <template #footer>
      <RouterLink to="/login" class="reset-form__link">← Volver a iniciar sesión</RouterLink>
    </template>

    <template #page-footer>
      <AppFooter />
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
.reset-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__alert {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-soft);
    color: var(--color-danger);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  &__link {
    color: var(--color-secondary);
    font-weight: var(--font-weight-semibold);
  }
}
</style>
