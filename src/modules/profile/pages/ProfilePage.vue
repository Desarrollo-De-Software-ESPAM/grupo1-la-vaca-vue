<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { FormField } from '@/design-system/molecules'
import { AppFooter } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import { DashboardLayout } from '@/design-system/templates'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { logout, resendVerification } from '@/modules/auth/services/auth.service'
import { notify } from '@/shared/notifications'
import AvatarDropzone from '../components/AvatarDropzone.vue'
import type { UserProfile } from '../models/profile.model'
import { changePassword, getProfile, updateProfile, uploadAvatar } from '../services/profile.service'

const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Inicio', to: '/' },
  { label: 'Mis vacas', to: '/pools' },
  { label: 'Perfil', to: '/profile' },
]

const profile = ref<UserProfile | null>(null)
const loading = ref(true)
const saving = ref(false)
const savingPassword = ref(false)
const editingPassword = ref(false)
const uploadingAvatar = ref(false)
const resendingVerification = ref(false)
const loadError = ref('')
const feedback = ref<{ type: 'success' | 'error'; message: string } | null>(null)
const passwordFeedback = ref<{ type: 'success' | 'error'; message: string } | null>(null)

const form = reactive({
  firstName: '',
  lastName: '',
  identificationNumber: '',
  phone: '',
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

function resetPasswordForm(): void {
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

function startEditingPassword(): void {
  passwordFeedback.value = null
  resetPasswordForm()
  editingPassword.value = true
}

function cancelEditingPassword(): void {
  passwordFeedback.value = null
  resetPasswordForm()
  editingPassword.value = false
}

async function handleChangePassword(): Promise<void> {
  if (savingPassword.value) return
  passwordFeedback.value = null

  if (!passwordForm.currentPassword) {
    passwordFeedback.value = { type: 'error', message: 'Ingresa tu contraseña actual.' }
    return
  }
  if (passwordForm.newPassword.length < 8) {
    passwordFeedback.value = {
      type: 'error',
      message: 'La nueva contraseña debe tener al menos 8 caracteres.',
    }
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordFeedback.value = {
      type: 'error',
      message: 'La confirmación no coincide con la nueva contraseña.',
    }
    return
  }
  if (passwordForm.currentPassword === passwordForm.newPassword) {
    passwordFeedback.value = {
      type: 'error',
      message: 'La nueva contraseña debe ser diferente a la actual.',
    }
    return
  }

  savingPassword.value = true
  try {
    await changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    })
    resetPasswordForm()
    editingPassword.value = false
    passwordFeedback.value = { type: 'success', message: 'Contraseña actualizada correctamente.' }
    notify('success', 'Contraseña actualizada correctamente.')
  } catch (err) {
    passwordFeedback.value = {
      type: 'error',
      message: err instanceof Error ? err.message : 'No se pudo actualizar la contraseña.',
    }
  } finally {
    savingPassword.value = false
  }
}

async function loadProfile(): Promise<void> {
  loading.value = true
  loadError.value = ''

  try {
    const data = await getProfile()
    profile.value = data
    form.firstName = data.firstName
    form.lastName = data.lastName
    form.identificationNumber = data.identificationNumber ?? ''
    form.phone = data.phone ?? ''
  } catch (err) {
    loadError.value =
      err instanceof Error
        ? err.message
        : 'No se pudo cargar tu perfil. Verifica tu sesión e intenta nuevamente.'
  } finally {
    loading.value = false
  }
}

async function handleSave(): Promise<void> {
  if (!profile.value) return

  saving.value = true
  feedback.value = null

  try {
    const updated = await updateProfile(profile.value.id, {
      firstName: form.firstName,
      lastName: form.lastName,
      identificationNumber: form.identificationNumber,
      phone: form.phone,
    })
    profile.value = updated
    form.firstName = updated.firstName
    form.lastName = updated.lastName
    form.identificationNumber = updated.identificationNumber ?? ''
    form.phone = updated.phone ?? ''
    feedback.value = { type: 'success', message: 'Perfil actualizado correctamente.' }
    notify('success', 'Perfil actualizado correctamente.')
  } catch (err) {
    feedback.value = {
      type: 'error',
      message: err instanceof Error ? err.message : 'No se pudo actualizar el perfil.',
    }
  } finally {
    saving.value = false
  }
}

async function handleAvatarSelect(file: File): Promise<void> {
  if (!profile.value || uploadingAvatar.value) return
  uploadingAvatar.value = true
  feedback.value = null

  try {
    const result = await uploadAvatar(file)
    profile.value = result.profile
    notify('success', 'Foto de perfil actualizada.')
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo subir la imagen.'
    feedback.value = { type: 'error', message }
    notify('error', message)
  } finally {
    uploadingAvatar.value = false
  }
}

async function handleResendVerification(): Promise<void> {
  if (!profile.value || profile.value.emailVerified || resendingVerification.value) return
  resendingVerification.value = true
  try {
    await resendVerification(profile.value.email)
    notify('success', 'Enlace de verificación enviado. Revisa tu correo.')
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No se pudo reenviar el correo de verificación.'
    notify('error', message)
  } finally {
    resendingVerification.value = false
  }
}

async function handleLogout(): Promise<void> {
  await logout()
  await router.push('/login')
}

onMounted(() => {
  void loadProfile()
})
</script>

<template>
  <DashboardLayout
    title="Mi perfil"
    subtitle="Administra tu información personal y revisa tu actividad en La Vaca."
  >
    <template #navbar>
      <AuthNavbar :links="navLinks" />
    </template>

    <template #actions>
      <BaseButton variant="outline" size="sm" @click="handleLogout"> Cerrar sesión </BaseButton>
    </template>

    <div v-if="loading" class="profile-page__loading">Cargando perfil...</div>

    <p v-else-if="loadError" class="profile-page__alert profile-page__alert--error" role="alert">
      {{ loadError }}
    </p>

    <div v-else-if="profile" class="profile-page__grid">
      <section class="profile-page__card">
        <div class="profile-page__summary">
          <AvatarDropzone
            :photo-url="profile.photoUrl"
            :fallback-initial="profile.name.charAt(0).toUpperCase()"
            :uploading="uploadingAvatar"
            @select="handleAvatarSelect"
          />
          <div class="profile-page__identity">
            <h2 class="profile-page__name">{{ profile.name }}</h2>
            <p class="profile-page__email">{{ profile.email }}</p>
            <BaseBadge :variant="profile.role === 'admin' ? 'warning' : 'info'">
              {{ profile.role === 'admin' ? 'Administrador' : 'Usuario' }}
            </BaseBadge>
          </div>
        </div>

        <dl class="profile-page__stats">
          <div class="profile-page__stat">
            <dt class="profile-page__stat-label">Correo verificado</dt>
            <dd class="profile-page__stat-value">
              {{ profile.emailVerified ? 'Sí' : 'No' }}
            </dd>
          </div>
          <div class="profile-page__stat">
            <dt class="profile-page__stat-label">Identificación</dt>
            <dd class="profile-page__stat-value">
              {{ profile.identificationNumber || '—' }}
            </dd>
          </div>
        </dl>

        <BaseButton
          v-if="!profile.emailVerified"
          variant="outline"
          size="sm"
          :loading="resendingVerification"
          @click="handleResendVerification"
        >
          Reenviar verificación de correo
        </BaseButton>
      </section>

      <section class="profile-page__card">
        <h2 class="profile-page__section-title">Editar información</h2>

        <form class="profile-page__form" novalidate @submit.prevent="handleSave">
          <p
            v-if="feedback"
            class="profile-page__alert"
            :class="`profile-page__alert--${feedback.type}`"
            role="status"
          >
            {{ feedback.message }}
          </p>

          <div class="profile-page__row">
            <FormField
              id="profile-first-name"
              v-model="form.firstName"
              label="Nombres"
              placeholder="Tus nombres"
              :disabled="saving"
              required
            />

            <FormField
              id="profile-last-name"
              v-model="form.lastName"
              label="Apellidos"
              placeholder="Tus apellidos"
              :disabled="saving"
              required
            />
          </div>

          <div class="profile-page__row">
            <FormField
              id="profile-identification"
              v-model="form.identificationNumber"
              label="Número de identificación"
              placeholder="1312345678"
              :disabled="saving"
            />

            <FormField
              id="profile-phone"
              v-model="form.phone"
              type="tel"
              label="Teléfono"
              placeholder="+593 99 000 0000"
              :disabled="saving"
            />
          </div>

          <div class="profile-page__form-actions">
            <BaseButton type="submit" variant="primary" :loading="saving">
              Guardar cambios
            </BaseButton>
          </div>
        </form>

        <div class="profile-page__password-section">
          <h3 class="profile-page__subsection-title">Contraseña</h3>

          <p
            v-if="passwordFeedback"
            class="profile-page__alert"
            :class="`profile-page__alert--${passwordFeedback.type}`"
            role="status"
          >
            {{ passwordFeedback.message }}
          </p>

          <div v-if="!editingPassword" class="profile-page__password-preview">
            <FormField
              id="profile-password-masked"
              model-value="••••••••"
              type="password"
              label="Contraseña actual"
              disabled
            />
            <BaseButton variant="outline" size="sm" @click="startEditingPassword">
              Editar contraseña
            </BaseButton>
          </div>

          <form v-else class="profile-page__form" novalidate @submit.prevent="handleChangePassword">
            <FormField
              id="profile-current-password"
              v-model="passwordForm.currentPassword"
              type="password"
              label="Contraseña actual"
              placeholder="Ingresa tu contraseña actual"
              autocomplete="current-password"
              :disabled="savingPassword"
              required
            />

            <div class="profile-page__row">
              <FormField
                id="profile-new-password"
                v-model="passwordForm.newPassword"
                type="password"
                label="Nueva contraseña"
                placeholder="Mínimo 8 caracteres"
                autocomplete="new-password"
                :disabled="savingPassword"
                required
              />

              <FormField
                id="profile-confirm-password"
                v-model="passwordForm.confirmPassword"
                type="password"
                label="Confirmar contraseña"
                placeholder="Repite la nueva contraseña"
                autocomplete="new-password"
                :disabled="savingPassword"
                required
              />
            </div>

            <div class="profile-page__form-actions profile-page__password-actions">
              <BaseButton
                type="button"
                variant="outline"
                :disabled="savingPassword"
                @click="cancelEditingPassword"
              >
                Cancelar
              </BaseButton>
              <BaseButton type="submit" variant="primary" :loading="savingPassword">
                Actualizar contraseña
              </BaseButton>
            </div>
          </form>
        </div>
      </section>
    </div>

    <template #footer>
      <AppFooter hide-login-link />
    </template>
  </DashboardLayout>
</template>

<style scoped lang="scss">
@use '../../../styles/tokens' as *;

.profile-page {
  &__loading {
    padding: var(--space-8);
    text-align: center;
    color: var(--color-text-secondary);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);

    @include respond-to(lg) {
      grid-template-columns: minmax(280px, 360px) 1fr;
      align-items: start;
    }
  }

  &__card {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    padding: var(--space-6);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
  }

  &__summary {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  &__avatar {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-full);
    background-color: var(--color-primary-soft);
    color: var(--color-text-on-primary);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
  }

  &__identity {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    min-width: 0;
  }

  &__name {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__email {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    word-break: break-word;
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    margin: 0;
  }

  &__stat {
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-surface-subtle);
  }

  &__stat-label {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__stat-value {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
    word-break: break-word;
  }

  &__section-title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__row {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);

    @include respond-to(sm) {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  &__password-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-border);
  }

  &__subsection-title {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__password-preview {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);

    @include respond-to(sm) {
      flex-direction: row;
      align-items: flex-end;
      gap: var(--space-4);

      > :first-child {
        flex: 1;
      }
    }
  }

  &__password-actions {
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__form-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: var(--space-2);
  }

  &__alert {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);

    &--success {
      background-color: var(--color-success-soft);
      color: var(--color-success);
    }

    &--error {
      background-color: var(--color-danger-soft);
      color: var(--color-danger);
    }
  }
}
</style>
