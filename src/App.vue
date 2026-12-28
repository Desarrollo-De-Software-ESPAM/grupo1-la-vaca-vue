<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { ToastContainer } from '@/design-system/organisms'
import ErrorFallbackPage from '@/modules/errors/pages/ErrorFallbackPage.vue'
import {
  dismissNotification,
  notifications,
  pauseNotification,
  resumeNotification,
} from '@/shared/notifications'

const router = useRouter()
const errorMessage = ref('')

onErrorCaptured((err) => {
  errorMessage.value =
    err instanceof Error && err.message.trim().length > 0
      ? err.message
      : 'Ocurrió un error inesperado al cargar esta sección. Intenta nuevamente.'
  return false
})

function handleRetry(): void {
  errorMessage.value = ''
}

function handleGoHome(): void {
  errorMessage.value = ''
  void router.push('/')
}
</script>

<template>
  <ToastContainer
    :items="notifications"
    @dismiss="dismissNotification"
    @pause="pauseNotification"
    @resume="resumeNotification"
  />
  <ErrorFallbackPage
    v-if="errorMessage"
    :message="errorMessage"
    @retry="handleRetry"
    @home="handleGoHome"
  />
  <RouterView v-else />
</template>
