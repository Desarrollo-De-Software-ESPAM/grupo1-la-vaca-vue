import { createRouter, createWebHistory } from 'vue-router'
import { landingRoutes } from '@/modules/landing/landing.routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...landingRoutes],
})

export default router
