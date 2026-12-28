<script setup lang="ts">
import { computed, ref } from 'vue'
import { resolveMediaUrl } from '../services/profile.service'

defineOptions({ name: 'AvatarDropzone' })

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

const props = withDefaults(
  defineProps<{
    photoUrl?: string | null
    fallbackInitial: string
    uploading?: boolean
  }>(),
  {
    photoUrl: null,
    uploading: false,
  },
)

const emit = defineEmits<{
  select: [file: File]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const localError = ref('')

const resolvedUrl = computed(() => resolveMediaUrl(props.photoUrl))

function validateAndEmit(file: File | undefined): void {
  localError.value = ''
  if (!file) return

  if (!ALLOWED_TYPES.includes(file.type)) {
    localError.value = 'Formato no permitido. Usa JPEG, PNG o WebP.'
    return
  }

  if (file.size > MAX_BYTES) {
    localError.value = 'La imagen no debe superar los 5 MB.'
    return
  }

  emit('select', file)
}

function openFilePicker(): void {
  if (props.uploading) return
  inputRef.value?.click()
}

function handleFileChange(event: Event): void {
  const target = event.target as HTMLInputElement
  validateAndEmit(target.files?.[0])
  target.value = ''
}

function handleDragOver(event: DragEvent): void {
  event.preventDefault()
  if (!props.uploading) {
    isDragging.value = true
  }
}

function handleDragLeave(): void {
  isDragging.value = false
}

function handleDrop(event: DragEvent): void {
  event.preventDefault()
  isDragging.value = false
  if (props.uploading) return
  validateAndEmit(event.dataTransfer?.files?.[0])
}
</script>

<template>
  <div class="avatar-dropzone">
    <div
      class="avatar-dropzone__area"
      :class="{
        'avatar-dropzone__area--dragging': isDragging,
        'avatar-dropzone__area--uploading': uploading,
      }"
      role="button"
      tabindex="0"
      aria-label="Cambiar foto de perfil"
      @click="openFilePicker"
      @keydown.enter.prevent="openFilePicker"
      @keydown.space.prevent="openFilePicker"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <img
        v-if="resolvedUrl"
        :src="resolvedUrl"
        alt="Foto de perfil"
        class="avatar-dropzone__image"
      />
      <span v-else class="avatar-dropzone__initial" aria-hidden="true">
        {{ fallbackInitial }}
      </span>

      <span class="avatar-dropzone__overlay">
        {{ uploading ? 'Subiendo...' : 'Arrastra o haz clic' }}
      </span>
    </div>

    <input
      ref="inputRef"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      class="avatar-dropzone__input"
      @change="handleFileChange"
    />

    <p class="avatar-dropzone__hint">JPEG, PNG o WebP · máx. 5 MB</p>
    <p v-if="localError" class="avatar-dropzone__error" role="alert">
      {{ localError }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.avatar-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);

  &__area {
    position: relative;
    width: 96px;
    height: 96px;
    border-radius: var(--radius-full);
    overflow: hidden;
    border: 2px dashed var(--color-border-strong);
    background-color: var(--color-primary-soft);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      transform var(--transition-fast);

    &:hover,
    &--dragging {
      border-color: var(--color-primary);
      transform: scale(1.03);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    &--uploading {
      opacity: 0.7;
      cursor: wait;
    }
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__initial {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text-on-primary);
  }

  &__overlay {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    padding: 4px;
    background: rgba(0, 0, 0, 0.58);
    color: #fff;
    font-size: 10px;
    font-weight: var(--font-weight-semibold);
    text-align: center;
  }

  &__input {
    display: none;
  }

  &__hint {
    font-size: var(--font-size-xs);
    color: var(--color-text-secondary);
  }

  &__error {
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-danger);
    text-align: center;
  }
}
</style>
