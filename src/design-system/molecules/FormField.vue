<script setup lang="ts">
import { BaseInput, BaseLabel } from '../atoms'

export interface FormFieldProps {
  /** Unique id linking label and input */
  id: string
  /** Visible field label */
  label: string
  /** Bound field value */
  modelValue: string | number
  /** Native input type */
  type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'date'
  /** Placeholder text */
  placeholder?: string
  /** Validation error message */
  error?: string
  /** Optional helper hint shown when there is no error */
  hint?: string
  /** Marks the field as required */
  required?: boolean
  /** Disables the field */
  disabled?: boolean
  /** Native autocomplete attribute */
  autocomplete?: string
  /** Minimum value for date or number inputs */
  min?: string
  /** Maximum value for date or number inputs */
  max?: string
}

withDefaults(defineProps<FormFieldProps>(), {
  type: 'text',
  placeholder: '',
  error: '',
  hint: '',
  required: false,
  disabled: false,
  autocomplete: undefined,
  min: undefined,
  max: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="form-field">
    <BaseLabel :for-id="id" :required="required">
      {{ label }}
    </BaseLabel>

    <BaseInput
      :id="id"
      :model-value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :invalid="Boolean(error)"
      :autocomplete="autocomplete"
      :min="min"
      :max="max"
      @update:model-value="emit('update:modelValue', $event)"
    />

    <p v-if="error" class="form-field__error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="hint" class="form-field__hint">
      {{ hint }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__error {
    font-size: var(--font-size-xs);
    color: var(--color-danger);
    font-weight: var(--font-weight-medium);
  }

  &__hint {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }
}
</style>
