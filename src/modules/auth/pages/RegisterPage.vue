<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { register } from '../services/auth.service'

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Proyectos', to: '/pools' },
  { label: 'Ingresar', to: '/login' },
]

const router = useRouter()
const loading = ref(false)
const errorMessage = ref('')
const touched = ref(false)

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const errors = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

function validate(): boolean {
  errors.name = ''
  errors.email = ''
  errors.password = ''
  errors.confirmPassword = ''

  if (!form.name.trim()) {
    errors.name = 'Ingresa tu nombre completo.'
  }

  if (!form.email.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }

  if (!form.password) {
    errors.password = 'Crea una contraseña.'
  } else if (form.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.'
  }

  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }

  return !errors.name && !errors.email && !errors.password && !errors.confirmPassword
}

async function handleSubmit(): Promise<void> {
  touched.value = true
  if (!validate()) return

  loading.value = true
  errorMessage.value = ''

  try {
    await register({
      name: form.name,
      email: form.email,
      password: form.password,
    })
    await router.push('/profile')
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'No se pudo completar el registro. Intenta nuevamente.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout
    title="Crear cuenta"
    subtitle="Únete a La Vaca y organiza aportes grupales sin complicaciones."
  >
    <template #header>
      <Navbar
        brand="La Vaca"
        brand-to="/"
        :links="navLinks"
        secondary-action-label="Ingresar"
        secondary-action-to="/login"
        action-label="Crear Vaca"
        action-to="/pools/new"
      />
    </template>

    <form class="register-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="register-form__alert" role="alert">
        {{ errorMessage }}
      </p>

      <FormField
        id="register-name"
        v-model="form.name"
        label="Nombre completo"
        placeholder="Alex Vázquez"
        autocomplete="name"
        :error="touched ? errors.name : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-email"
        v-model="form.email"
        type="email"
        label="Correo electrónico"
        placeholder="ejemplo@espam.edu.ec"
        autocomplete="email"
        :error="touched ? errors.email : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-password"
        v-model="form.password"
        type="password"
        label="Contraseña"
        placeholder="Mínimo 6 caracteres"
        autocomplete="new-password"
        :error="touched ? errors.password : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-confirm-password"
        v-model="form.confirmPassword"
        type="password"
        label="Confirmar contraseña"
        placeholder="Repite tu contraseña"
        autocomplete="new-password"
        :error="touched ? errors.confirmPassword : ''"
        :disabled="loading"
        required
      />

      <BaseButton type="submit" variant="primary" block :loading="loading">
        Registrarse
      </BaseButton>
    </form>

    <template #footer>
      <span>¿Ya tienes una cuenta? </span>
      <RouterLink to="/login" class="register-form__link">Iniciar sesión</RouterLink>
    </template>

    <template #page-footer>
      <AppFooter />
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
.register-form {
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

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
