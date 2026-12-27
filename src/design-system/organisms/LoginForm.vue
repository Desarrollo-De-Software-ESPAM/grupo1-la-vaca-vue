<script setup lang="ts">
import { reactive, ref } from 'vue'
import { BaseButton } from '../atoms'
import { FormField } from '../molecules'

export interface LoginFormPayload {
  email: string
  password: string
}

export interface LoginFormProps {
  loading?: boolean
  errorMessage?: string
  submitLabel?: string
}

withDefaults(defineProps<LoginFormProps>(), {
  loading: false,
  errorMessage: '',
  submitLabel: 'Iniciar sesión',
})

const emit = defineEmits<{
  submit: [payload: LoginFormPayload]
}>()

const form = reactive<LoginFormPayload>({
  email: '',
  password: '',
})

const fieldErrors = reactive({
  email: '',
  password: '',
})

const touched = ref(false)

function validate(): boolean {
  fieldErrors.email = ''
  fieldErrors.password = ''

  if (!form.email.trim()) {
    fieldErrors.email = 'Ingresa tu correo electrónico.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    fieldErrors.email = 'Ingresa un correo electrónico válido.'
  }

  if (!form.password) {
    fieldErrors.password = 'Ingresa tu contraseña.'
  } else if (form.password.length < 6) {
    fieldErrors.password = 'La contraseña debe tener al menos 6 caracteres.'
  }

  return !fieldErrors.email && !fieldErrors.password
}

function handleSubmit(): void {
  touched.value = true
  if (!validate()) return
  emit('submit', {
    email: form.email.trim(),
    password: form.password,
  })
}
</script>

<template>
  <form class="login-form" novalidate @submit.prevent="handleSubmit">
    <p v-if="errorMessage" class="login-form__alert" role="alert">
      {{ errorMessage }}
    </p>

    <FormField
      id="login-email"
      v-model="form.email"
      type="email"
      label="Correo electrónico"
      placeholder="ejemplo@espam.edu.ec"
      autocomplete="email"
      :error="touched ? fieldErrors.email : ''"
      :disabled="loading"
      required
    />

    <FormField
      id="login-password"
      v-model="form.password"
      type="password"
      label="Contraseña"
      placeholder="••••••••"
      autocomplete="current-password"
      :error="touched ? fieldErrors.password : ''"
      :disabled="loading"
      required
    />

    <div class="login-form__actions">
      <BaseButton type="submit" variant="primary" size="md" block :loading="loading">
        {{ submitLabel }}
      </BaseButton>
    </div>

    <div v-if="$slots.footer" class="login-form__footer">
      <slot name="footer" />
    </div>
  </form>
</template>

<style scoped lang="scss">
.login-form {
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

  &__actions {
    margin-top: var(--space-2);
  }

  &__footer {
    margin-top: var(--space-2);
    text-align: center;
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}
</style>

