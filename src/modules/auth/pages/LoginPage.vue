<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { LoginForm } from '@/design-system/organisms'
import type { LoginFormPayload } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { login } from '../services/auth.service'

const router = useRouter()
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin(payload: LoginFormPayload): Promise<void> {
  loading.value = true
  errorMessage.value = ''

  try {
    await login(payload)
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
    <LoginForm :loading="loading" :error-message="errorMessage" @submit="handleLogin" />

    <p class="auth-page__hint">
      Cuenta demo: <strong>alex.vazquez@espam.edu.ec</strong> / <strong>password123</strong>
    </p>

    <template #footer>
      <span>¿Aún no tienes cuenta? </span>
      <RouterLink to="/register" class="auth-page__link">Crear cuenta</RouterLink>
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
.auth-page {
  &__hint {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
    text-align: center;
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
