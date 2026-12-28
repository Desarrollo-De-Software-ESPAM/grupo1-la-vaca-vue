<script setup lang="ts">
import { useRouter } from 'vue-router'
import { BaseButton } from '@/design-system/atoms'
import { Navbar, UserMenu } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { notify } from '@/shared/notifications'
import { resolveMediaUrl } from '@/modules/profile/services/profile.service'
import { currentUser, logout } from '../services/auth.service'

defineOptions({ name: 'AuthNavbar' })

export interface AuthNavbarProps {
  links?: NavbarLink[]
  actionLabel?: string
  actionTo?: string
  guestActionLabel?: string
  guestActionTo?: string
  secondaryActionLabel?: string
  secondaryActionTo?: string
}

withDefaults(defineProps<AuthNavbarProps>(), {
  links: () => [],
  actionLabel: 'Crear Vaca',
  actionTo: '/pools/new',
  guestActionLabel: 'Crear cuenta',
  guestActionTo: '/register',
  secondaryActionLabel: 'Ingresar',
  secondaryActionTo: '/login',
})

const router = useRouter()

async function handleLogout(): Promise<void> {
  await logout()
  notify('info', 'Has cerrado sesión correctamente.')
  await router.push('/')
}
</script>

<template>
  <Navbar brand="La Vaca" brand-to="/" :links="links">
    <template #actions>
      <template v-if="currentUser">
        <RouterLink
          v-if="actionLabel && actionTo"
          :to="actionTo"
          class="auth-navbar__action"
        >
          <BaseButton variant="primary" size="sm" block>
            {{ actionLabel }}
          </BaseButton>
        </RouterLink>
        <UserMenu
          :name="currentUser.name"
          :email="currentUser.email"
          :photo-url="resolveMediaUrl(currentUser.photoUrl)"
          profile-to="/profile"
          @logout="handleLogout"
        />
      </template>

      <template v-else>
        <RouterLink
          v-if="secondaryActionLabel && secondaryActionTo"
          :to="secondaryActionTo"
          class="auth-navbar__action"
        >
          <BaseButton variant="outline" size="sm" block>
            {{ secondaryActionLabel }}
          </BaseButton>
        </RouterLink>
        <RouterLink
          v-if="guestActionLabel && guestActionTo"
          :to="guestActionTo"
          class="auth-navbar__action"
        >
          <BaseButton variant="primary" size="sm" block>
            {{ guestActionLabel }}
          </BaseButton>
        </RouterLink>
      </template>
    </template>
  </Navbar>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.auth-navbar__action {
  width: 100%;

  @include respond-to(md) {
    width: auto;
  }
}
</style>
