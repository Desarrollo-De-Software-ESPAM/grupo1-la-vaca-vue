<script setup lang="ts">
import { computed, ref } from 'vue'

export interface BaseInputProps {
  /** Bound input value */
  modelValue: string | number
  /** HTML id for label association */
  id?: string
  /** Native input type */
  type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'date'
  /** Placeholder text */
  placeholder?: string
  /** Disables the input */
  disabled?: boolean
  /** Marks the input as invalid */
  invalid?: boolean
  /** Marks the input as required */
  required?: boolean
  /** Native autocomplete attribute */
  autocomplete?: string
  /** Minimum value for date or number inputs */
  min?: string
  /** Maximum value for date or number inputs */
  max?: string
}

const props = withDefaults(defineProps<BaseInputProps>(), {
  id: undefined,
  type: 'text',
  placeholder: '',
  disabled: false,
  invalid: false,
  required: false,
  autocomplete: undefined,
  min: undefined,
  max: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const passwordVisible = ref(false)

const isPasswordField = computed(() => props.type === 'password')
const resolvedType = computed(() =>
  isPasswordField.value && passwordVisible.value ? 'text' : props.type,
)

function togglePasswordVisibility(): void {
  passwordVisible.value = !passwordVisible.value
}

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div v-if="isPasswordField" class="base-input-wrap">
    <input
      :id="id"
      :type="resolvedType"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :autocomplete="autocomplete"
      :aria-invalid="invalid || undefined"
      class="base-input base-input--with-toggle"
      :class="{ 'base-input--invalid': invalid }"
      @input="onInput"
    />
    <button
      type="button"
      class="base-input__toggle"
      :disabled="disabled"
      :aria-label="passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      :aria-pressed="passwordVisible"
      @click="togglePasswordVisibility"
    >
      <svg
        v-if="passwordVisible"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
      <svg
        v-else
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
  </div>

  <input
    v-else
    :id="id"
    :type="resolvedType"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :autocomplete="autocomplete"
    :min="min"
    :max="max"
    :aria-invalid="invalid || undefined"
    class="base-input"
    :class="{ 'base-input--invalid': invalid }"
    @input="onInput"
  />
</template>

<style scoped lang="scss">
.base-input-wrap {
  position: relative;
  width: 100%;
}

.base-input {
  width: 100%;
  min-height: 44px;
  padding: var(--space-3) var(--space-4);
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  line-height: var(--line-height-normal);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);

  &--with-toggle {
    padding-right: 2.75rem;
  }

  &::placeholder {
    color: var(--color-text-muted);
  }

  &:focus {
    outline: none;
    border-color: var(--color-secondary);
    box-shadow: 0 0 0 3px var(--color-secondary-soft);
  }

  &:disabled {
    background-color: var(--color-surface-subtle);
    color: var(--color-text-muted);
    cursor: not-allowed;
  }

  &--invalid {
    border-color: var(--color-danger);

    &:focus {
      border-color: var(--color-danger);
      box-shadow: 0 0 0 3px var(--color-danger-soft);
    }
  }

  &__toggle {
    position: absolute;
    top: 50%;
    right: var(--space-2);
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm);
    background-color: transparent;
    color: var(--color-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    &:hover:not(:disabled) {
      color: var(--color-text);
      background-color: var(--color-surface-subtle);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }
}
</style>
