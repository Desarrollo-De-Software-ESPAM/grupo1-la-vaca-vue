<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'EmojiPicker' })

export interface EmojiCategory {
  id: string
  label: string
  emojis: string[]
}

const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'popular',
    label: 'Populares',
    emojis: ['🐄', '🎉', '✈️', '🍕', '🎁', '💰', '🏖️', '🎂', '🏠', '🚗'],
  },
  {
    id: 'food',
    label: 'Comida',
    emojis: ['🍔', '🌮', '🍣', '🍻', '☕', '🍰', '🥩', '🍿', '🍷', '🥗'],
  },
  {
    id: 'travel',
    label: 'Viajes y eventos',
    emojis: ['🏕️', '🗺️', '🏔️', '🎶', '🎟️', '⚽', '🎮', '🎓', '💍', '🚀'],
  },
  {
    id: 'goals',
    label: 'Metas',
    emojis: ['💻', '📱', '🎧', '📷', '🏋️', '📚', '🐾', '🌱', '❤️', '✨'],
  },
]

const props = withDefaults(
  defineProps<{
    modelValue?: string
    id?: string
  }>(),
  {
    modelValue: '🐄',
    id: 'pool-emoji',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const open = ref(false)
const customInput = ref('')
const containerRef = ref<HTMLElement | null>(null)

function toggle(): void {
  open.value = !open.value
}

function close(): void {
  open.value = false
}

function selectEmoji(emoji: string): void {
  emit('update:modelValue', emoji)
  customInput.value = ''
  close()
}

function applyCustomEmoji(): void {
  const trimmed = customInput.value.trim()
  if (!trimmed) return
  emit('update:modelValue', trimmed.slice(0, 16))
  customInput.value = ''
  close()
}

function handleOutsideClick(event: MouseEvent): void {
  if (!open.value || !containerRef.value) return
  if (!containerRef.value.contains(event.target as Node)) {
    close()
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (open.value && event.key === 'Escape') {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div ref="containerRef" class="emoji-picker">
    <button
      :id="props.id"
      type="button"
      class="emoji-picker__trigger"
      :aria-expanded="open"
      aria-haspopup="dialog"
      aria-label="Seleccionar ícono de la vaca"
      @click="toggle"
    >
      <span class="emoji-picker__preview" aria-hidden="true">{{
        props.modelValue || '🐄'
      }}</span>
      <span class="emoji-picker__trigger-label">Elegir ícono</span>
    </button>

    <div
      v-if="open"
      class="emoji-picker__popover"
      role="dialog"
      aria-label="Selector de íconos"
    >
      <div
        v-for="category in EMOJI_CATEGORIES"
        :key="category.id"
        class="emoji-picker__category"
      >
        <p class="emoji-picker__category-label">{{ category.label }}</p>
        <div class="emoji-picker__grid">
          <button
            v-for="emoji in category.emojis"
            :key="emoji"
            type="button"
            class="emoji-picker__option"
            :class="{ 'emoji-picker__option--selected': props.modelValue === emoji }"
            :aria-label="`Elegir ${emoji}`"
            @click="selectEmoji(emoji)"
          >
            {{ emoji }}
          </button>
        </div>
      </div>

      <div class="emoji-picker__custom">
        <input
          v-model="customInput"
          type="text"
          maxlength="16"
          class="emoji-picker__custom-input"
          placeholder="O pega otro emoji..."
          aria-label="Pegar un emoji personalizado"
          @keydown.enter.prevent="applyCustomEmoji"
        />
        <button
          type="button"
          class="emoji-picker__custom-btn"
          @click="applyCustomEmoji"
        >
          Usar
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.emoji-picker {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  width: 100%;

  &__trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 44px;
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border-strong);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: border-color var(--transition-fast);

    &:hover {
      border-color: var(--color-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  &__preview {
    font-size: 1.5rem;
    line-height: 1;
  }

  &__trigger-label {
    color: var(--color-text-secondary);
  }

  &__popover {
    position: absolute;
    top: calc(100% + var(--space-2));
    left: 0;
    z-index: 30;
    width: min(100%, 340px);
    max-height: 320px;
    overflow-y: auto;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    box-shadow: var(--shadow-lg, 0 12px 24px rgba(0, 0, 0, 0.12));
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__category {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__category-label {
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--space-1);
  }

  &__option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background-color: transparent;
    font-size: 1.35rem;
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);

    &:hover {
      background-color: var(--color-surface-subtle);
    }

    &--selected {
      background-color: var(--color-primary-soft);
      border-color: var(--color-primary);
    }
  }

  &__custom {
    display: flex;
    gap: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }

  &__custom-input {
    flex: 1;
    min-width: 0;
    min-height: 36px;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border-strong);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: var(--font-size-sm);
  }

  &__custom-btn {
    min-height: 36px;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-sm);
    border: none;
    background-color: var(--color-primary);
    color: var(--color-text-on-primary);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
  }
}
</style>
