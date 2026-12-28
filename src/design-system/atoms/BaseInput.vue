<script setup lang="ts">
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
}

withDefaults(defineProps<BaseInputProps>(), {
  id: undefined,
  type: 'text',
  placeholder: '',
  disabled: false,
  invalid: false,
  required: false,
  autocomplete: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <input
    :id="id"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :autocomplete="autocomplete"
    :aria-invalid="invalid || undefined"
    class="base-input"
    :class="{ 'base-input--invalid': invalid }"
    @input="onInput"
  />
</template>

<style scoped lang="scss">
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
}
</style>
