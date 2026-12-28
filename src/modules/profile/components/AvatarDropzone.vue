<script setup lang="ts">
import { computed, ref, useId } from 'vue'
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

const dialogTitleId = useId()
const dialogRef = ref<HTMLDialogElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const localError = ref('')
let pressedOutside = false

const resolvedUrl = computed(() => resolveMediaUrl(props.photoUrl))
const hasImage = computed(() => Boolean(resolvedUrl.value))
const actionLabel = computed(() =>
  hasImage.value ? 'Editar foto de perfil' : 'Subir foto de perfil',
)

function openModal(): void {
  if (props.uploading) return
  localError.value = ''
  isDragging.value = false
  dialogRef.value?.showModal()
}

function closeModal(): void {
  isDragging.value = false
  localError.value = ''
  dialogRef.value?.close()
}

function handleDialogClose(): void {
  isDragging.value = false
  localError.value = ''
}

function isPointerOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

function handleDialogPointerDown(event: PointerEvent): void {
  if ('closedBy' in HTMLDialogElement.prototype) return
  const dialog = dialogRef.value
  if (!dialog) return
  pressedOutside = isPointerOutsideDialog(event, dialog)
}

function handleDialogPointerUp(event: PointerEvent): void {
  if ('closedBy' in HTMLDialogElement.prototype) return
  const dialog = dialogRef.value
  if (!dialog) return
  if (pressedOutside && isPointerOutsideDialog(event, dialog)) {
    closeModal()
  }
  pressedOutside = false
}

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
  closeModal()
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
    <button
      type="button"
      class="avatar-dropzone__trigger"
      :class="{
        'avatar-dropzone__trigger--uploading': uploading,
      }"
      :disabled="uploading"
      :aria-label="actionLabel"
      @click="openModal"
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

      <span class="avatar-dropzone__overlay" aria-hidden="true">
        <span v-if="uploading" class="avatar-dropzone__spinner" />
        <svg
          v-else-if="hasImage"
          class="avatar-dropzone__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        <svg
          v-else
          class="avatar-dropzone__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" x2="12" y1="3" y2="15" />
        </svg>
      </span>
    </button>

    <dialog
      ref="dialogRef"
      class="avatar-dropzone__dialog"
      closedby="any"
      :aria-labelledby="dialogTitleId"
      @close="handleDialogClose"
      @pointerdown="handleDialogPointerDown"
      @pointerup="handleDialogPointerUp"
    >
      <div class="avatar-dropzone__modal">
        <div class="avatar-dropzone__modal-header">
          <h1 :id="dialogTitleId" class="avatar-dropzone__modal-title">
            {{ actionLabel }}
          </h1>
          <button
            type="button"
            class="avatar-dropzone__close"
            aria-label="Cerrar"
            @click="closeModal"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="18" x2="6" y1="6" y2="18" />
              <line x1="6" x2="18" y1="6" y2="18" />
            </svg>
          </button>
        </div>

        <div
          class="avatar-dropzone__area"
          :class="{
            'avatar-dropzone__area--dragging': isDragging,
          }"
          role="button"
          tabindex="0"
          autofocus
          aria-label="Arrastra una imagen o haz clic para seleccionarla"
          @click="openFilePicker"
          @keydown.enter.prevent="openFilePicker"
          @keydown.space.prevent="openFilePicker"
          @dragover="handleDragOver"
          @dragleave="handleDragLeave"
          @drop="handleDrop"
        >
          <span class="avatar-dropzone__area-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" x2="12" y1="3" y2="15" />
            </svg>
          </span>
          <p class="avatar-dropzone__area-title">Arrastra tu imagen aquí</p>
          <p class="avatar-dropzone__area-subtitle">o haz clic para seleccionar desde tu equipo</p>
          <p class="avatar-dropzone__area-hint">JPEG, PNG o WebP · máx. 5 MB</p>
        </div>

        <input
          ref="inputRef"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="avatar-dropzone__input"
          @change="handleFileChange"
        />

        <p v-if="localError" class="avatar-dropzone__error" role="alert">
          {{ localError }}
        </p>
      </div>
    </dialog>
  </div>
</template>

<style scoped lang="scss">
.avatar-dropzone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &__trigger {
    position: relative;
    width: 96px;
    height: 96px;
    padding: 0;
    border: 2px solid var(--color-border);
    border-radius: var(--radius-full);
    overflow: hidden;
    background-color: var(--color-primary-soft);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      transform var(--transition-fast);

    &:hover,
    &:focus-visible {
      border-color: var(--color-primary);
      transform: scale(1.03);
    }

    &:hover .avatar-dropzone__overlay,
    &:focus-visible .avatar-dropzone__overlay,
    &--uploading .avatar-dropzone__overlay {
      opacity: 1;
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    &--uploading {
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
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(22, 30, 46, 0.56);
    color: var(--color-text-on-secondary);
    opacity: 0;
    transition: opacity var(--transition-fast);
  }

  &__icon {
    width: 24px;
    height: 24px;
  }

  &__spinner {
    width: 22px;
    height: 22px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: var(--color-text-on-secondary);
    border-radius: var(--radius-full);
    animation: avatar-spin 0.7s linear infinite;
  }

  &__dialog {
    width: min(calc(100% - var(--space-8)), 420px);
    margin: auto;
    padding: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    background-color: var(--color-surface);
    color: var(--color-text);
    box-shadow: var(--shadow-lg);

    &:modal {
      overscroll-behavior: contain;
    }

    &::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
      background-color: rgba(22, 30, 46, 0.45);
      backdrop-filter: blur(2px);
    }
  }

  &__modal {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
  }

  &__modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__modal-title {
    margin: 0;
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__close {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: var(--radius-full);
    background-color: transparent;
    color: var(--color-text-secondary);
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);

    svg {
      width: 18px;
      height: 18px;
    }

    &:hover {
      background-color: var(--color-surface-subtle);
      color: var(--color-text);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  &__area {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding: var(--space-8) var(--space-4);
    text-align: center;
    border: 2px dashed var(--color-border-strong);
    border-radius: var(--radius-lg);
    background-color: var(--color-surface-subtle);
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast);

    &:hover,
    &--dragging {
      border-color: var(--color-primary);
      background-color: var(--color-primary-soft);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  &__area-icon {
    width: 48px;
    height: 48px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-full);
    background-color: var(--color-secondary-soft);
    color: var(--color-secondary);
    margin-bottom: var(--space-1);

    svg {
      width: 24px;
      height: 24px;
    }
  }

  &__area-title {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
  }

  &__area-subtitle {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__area-hint {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__input {
    display: none;
  }

  &__error {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    background-color: var(--color-danger-soft);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-danger);
    text-align: center;
  }
}

@keyframes avatar-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .avatar-dropzone__spinner {
    animation: none;
  }
}
</style>
