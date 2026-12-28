<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'UserMenu' })

export interface UserMenuProps {
  /** Display name used for avatar fallback initial and menu header */
  name: string
  /** Optional email address displayed inside the menu */
  email?: string
  /** Optional avatar image URL */
  photoUrl?: string | null
  /** Route path for the profile link */
  profileTo?: string
}

const props = withDefaults(defineProps<UserMenuProps>(), {
  email: undefined,
  photoUrl: null,
  profileTo: '/profile',
})

const emit = defineEmits<{
  logout: []
}>()

const menuOpen = ref(false)
const rootEl = ref<HTMLElement | null>(null)

const initial = computed(() => {
  const trimmed = props.name.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'U'
})

function toggleMenu(): void {
  menuOpen.value = !menuOpen.value
}

function closeMenu(): void {
  menuOpen.value = false
}

function handleLogout(): void {
  closeMenu()
  emit('logout')
}

function handleOutsideClick(event: MouseEvent): void {
  if (!menuOpen.value || !rootEl.value) return
  if (event.target instanceof Node && !rootEl.value.contains(event.target)) {
    closeMenu()
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && menuOpen.value) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div ref="rootEl" class="user-menu">
    <button
      type="button"
      class="user-menu__trigger"
      :aria-expanded="menuOpen"
      aria-haspopup="menu"
      :aria-label="`Menú de usuario de ${name}`"
      @click="toggleMenu"
    >
      <img v-if="photoUrl" :src="photoUrl" :alt="name" class="user-menu__avatar-img" />
      <span v-else class="user-menu__avatar-initial" aria-hidden="true">{{ initial }}</span>
    </button>

    <div v-if="menuOpen" class="user-menu__dropdown" role="menu">
      <div class="user-menu__header">
        <p class="user-menu__name">{{ name }}</p>
        <p v-if="email" class="user-menu__email">{{ email }}</p>
      </div>

      <RouterLink :to="profileTo" class="user-menu__item" role="menuitem" @click="closeMenu">
        Mi perfil
      </RouterLink>

      <button
        type="button"
        class="user-menu__item user-menu__item--danger"
        role="menuitem"
        @click="handleLogout"
      >
        Cerrar sesión
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/tokens' as *;

.user-menu {
  position: relative;
  display: inline-flex;
  align-items: center;

  &__trigger {
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: var(--radius-full);
    border: 2px solid var(--color-border);
    background-color: var(--color-primary-soft);
    color: var(--color-text-on-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    cursor: pointer;
    transition: border-color var(--transition-fast);

    &:hover,
    &:focus-visible {
      border-color: var(--color-primary);
    }
  }

  &__avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__avatar-initial {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-extrabold);
    line-height: 1;
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + var(--space-2));
    left: 0;
    z-index: var(--z-dropdown, 50);
    min-width: 220px;
    padding: var(--space-2);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);

    @include respond-to(md) {
      left: auto;
      right: 0;
    }
  }

  &__header {
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    margin-bottom: var(--space-1);
  }

  &__name {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__email {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
    word-break: break-word;
  }

  &__item {
    width: 100%;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    border: none;
    background-color: transparent;
    color: var(--color-text);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-align: left;
    cursor: pointer;
    transition: background-color var(--transition-fast);

    &:hover {
      background-color: var(--color-surface-subtle);
    }

    &--danger {
      color: var(--color-danger);
    }
  }
}
</style>
