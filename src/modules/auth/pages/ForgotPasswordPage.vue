<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { requestPasswordReset } from '../services/auth.service'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Ingresar', to: '/login' },
]

const email = ref('')
const emailError = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const submitting = ref(false)

async function handleSubmit(): Promise<void> {
  emailError.value = ''
  errorMessage.value = ''
  successMessage.value = ''

  if (!EMAIL_PATTERN.test(email.value.trim())) {
    emailError.value = 'Ingresa un correo electrónico válido.'
    return
  }

  submitting.value = true
  try {
    await requestPasswordReset(email.value)
    successMessage.value =
      'Si el correo existe en La Vaca, recibirás un enlace para restablecer tu contraseña.'
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo procesar la solicitud.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthLayout
    title="Recuperar contraseña"
    subtitle="Ingresa tu correo y te enviaremos un enlace para crear una nueva contraseña."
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
      <p v-if="errorMessage" class="reset-form__alert reset-form__alert--error" role="alert">
        {{ errorMessage }}
      </p>
      <p v-if="successMessage" class="reset-form__alert reset-form__alert--success" role="status">
        {{ successMessage }}
      </p>

      <FormField
        id="forgot-email"
        v-model="email"
        label="Correo electrónico"
        type="email"
        placeholder="tu@correo.com"
        :error="emailError"
        required
      />

      <BaseButton variant="primary" type="submit" :loading="submitting" block>
        Enviar enlace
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
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);

    &--error {
      background-color: var(--color-danger-soft);
      color: var(--color-danger);
    }

    &--success {
      background-color: var(--color-success-soft);
      color: var(--color-success-text);
    }
  }

  &__link {
    color: var(--color-secondary);
    font-weight: var(--font-weight-semibold);
  }
}
</style>
