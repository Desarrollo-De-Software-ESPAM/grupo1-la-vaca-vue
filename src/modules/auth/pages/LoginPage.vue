<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { AppFooter, LoginForm, Navbar } from '@/design-system/organisms'
import type { LoginFormPayload } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { notify } from '@/shared/notifications'
import { login } from '../services/auth.service'

const router = useRouter()
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin(payload: LoginFormPayload): Promise<void> {
  loading.value = true
  errorMessage.value = ''

  try {
    await login(payload)
    notify('success', '¡Bienvenido! Has iniciado sesión correctamente.')
    await router.push('/profile')
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo iniciar sesión. Intenta nuevamente.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout
    title="Iniciar sesión"
    subtitle="Accede a tus vacas y gestiona tus aportes en La Vaca."
  >
    <template #header>
      <Navbar
        brand="La Vaca"
        brand-to="/"
        secondary-action-label="Inicio"
        secondary-action-to="/"
        action-label="Crear cuenta"
        action-to="/register"
      />
    </template>

    <LoginForm :loading="loading" :error-message="errorMessage" @submit="handleLogin" />

    <p class="auth-page__forgot">
      <RouterLink to="/forgot-password" class="auth-page__link">
        ¿Olvidaste tu contraseña?
      </RouterLink>
    </p>

    <template #footer>
      <span>¿Aún no tienes cuenta? </span>
      <RouterLink to="/register" class="auth-page__link">Crear cuenta</RouterLink>
    </template>

    <template #page-footer>
      <AppFooter :links="[{ label: 'Inicio', to: '/' }]" />
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
.auth-page {
  &__forgot {
    margin-top: var(--space-3);
    text-align: right;
    font-size: var(--font-size-sm);
  }

  &__link {
    color: var(--color-secondary);
    font-weight: var(--font-weight-semibold);

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
