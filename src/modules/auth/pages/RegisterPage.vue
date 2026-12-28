<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter, Navbar } from '@/design-system/organisms'
import { AuthLayout } from '@/design-system/templates'
import { notify } from '@/shared/notifications'
import { validatePasswordStrength } from '@/shared/validators'
import { register } from '../services/auth.service'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const errorMessage = ref('')
const touched = ref(false)

const form = reactive({
  firstName: '',
  lastName: '',
  identificationNumber: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

const errors = reactive({
  firstName: '',
  lastName: '',
  identificationNumber: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

function validate(): boolean {
  errors.firstName = ''
  errors.lastName = ''
  errors.identificationNumber = ''
  errors.email = ''
  errors.phone = ''
  errors.password = ''
  errors.confirmPassword = ''

  const firstName = form.firstName.trim()
  if (!firstName) {
    errors.firstName = 'Ingresa tus nombres.'
  } else if (firstName.length > 100) {
    errors.firstName = 'Los nombres no pueden superar los 100 caracteres.'
  }

  const lastName = form.lastName.trim()
  if (!lastName) {
    errors.lastName = 'Ingresa tus apellidos.'
  } else if (lastName.length > 100) {
    errors.lastName = 'Los apellidos no pueden superar los 100 caracteres.'
  }

  const identificationNumber = form.identificationNumber.trim()
  if (!identificationNumber) {
    errors.identificationNumber = 'Ingresa tu número de identificación.'
  } else if (identificationNumber.length < 5 || identificationNumber.length > 30) {
    errors.identificationNumber = 'La identificación debe tener entre 5 y 30 caracteres.'
  }

  const email = form.email.trim()
  if (!email) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }

  const phone = form.phone.trim()
  if (phone && (phone.length < 7 || phone.length > 20)) {
    errors.phone = 'El teléfono debe tener entre 7 y 20 caracteres.'
  }

  errors.password = validatePasswordStrength(form.password)

  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }

  return (
    !errors.firstName &&
    !errors.lastName &&
    !errors.identificationNumber &&
    !errors.email &&
    !errors.phone &&
    !errors.password &&
    !errors.confirmPassword
  )
}

async function handleSubmit(): Promise<void> {
  touched.value = true
  if (!validate()) return

  loading.value = true
  errorMessage.value = ''

  try {
    await register({
      firstName: form.firstName,
      lastName: form.lastName,
      identificationNumber: form.identificationNumber,
      email: form.email,
      password: form.password,
      ...(form.phone.trim() ? { phone: form.phone } : {}),
    })
    notify('success', '¡Cuenta creada! Bienvenido a La Vaca.')
    const redirectParam = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const target =
      redirectParam.startsWith('/') && !redirectParam.startsWith('//')
        ? redirectParam
        : '/profile'
    await router.push(target)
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
    wide
  >
    <template #header>
      <Navbar
        brand="La Vaca"
        brand-to="/"
        secondary-action-label="Inicio"
        secondary-action-to="/"
        action-label="Ingresar"
        action-to="/login"
      />
    </template>

    <form class="register-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="register-form__alert register-form__full" role="alert">
        {{ errorMessage }}
      </p>

      <FormField
        id="register-first-name"
        v-model="form.firstName"
        label="Nombres"
        placeholder="Alex"
        autocomplete="given-name"
        :error="touched ? errors.firstName : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-last-name"
        v-model="form.lastName"
        label="Apellidos"
        placeholder="Vázquez"
        autocomplete="family-name"
        :error="touched ? errors.lastName : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-identification"
        v-model="form.identificationNumber"
        label="Número de identificación"
        placeholder="1312345678"
        autocomplete="off"
        :error="touched ? errors.identificationNumber : ''"
        :disabled="loading"
        required
      />

      <FormField
        id="register-phone"
        v-model="form.phone"
        type="tel"
        label="Teléfono (opcional)"
        placeholder="+593 99 000 0000"
        autocomplete="tel"
        :error="touched ? errors.phone : ''"
        :disabled="loading"
      />

      <div class="register-form__full">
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
      </div>

      <FormField
        id="register-password"
        v-model="form.password"
        type="password"
        label="Contraseña"
        placeholder="Mín. 8, A-Z, a-z, 0-9 y símbolo"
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

      <div class="register-form__full">
        <BaseButton type="submit" variant="primary" block :loading="loading">
          Registrarse
        </BaseButton>
      </div>
    </form>

    <template #footer>
      <span>¿Ya tienes una cuenta? </span>
      <RouterLink to="/login" class="register-form__link">Iniciar sesión</RouterLink>
    </template>

    <template #page-footer>
      <AppFooter :links="[{ label: 'Inicio', to: '/' }]" />
    </template>
  </AuthLayout>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.register-form {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);

  @include respond-to(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

  &__link {
    color: var(--color-secondary);
    font-weight: var(--font-weight-semibold);

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
