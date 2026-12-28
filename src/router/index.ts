import { createRouter, createWebHistory } from 'vue-router'
import { authRoutes } from '@/modules/auth/auth.routes'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import { landingRoutes } from '@/modules/landing/landing.routes'
import { poolsRoutes } from '@/modules/pools/pools.routes'
import { profileRoutes } from '@/modules/profile/profile.routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...landingRoutes,
    ...authRoutes,
    ...poolsRoutes,
    ...contributionsRoutes,
    ...profileRoutes,
  ],
})

export default router
