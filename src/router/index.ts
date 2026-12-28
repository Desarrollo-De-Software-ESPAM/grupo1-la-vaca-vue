import { createRouter, createWebHistory } from 'vue-router'
import { authRoutes } from '@/modules/auth/auth.routes'
import { getCurrentSession } from '@/modules/auth/services/auth.service'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import { errorRoutes } from '@/modules/errors/errors.routes'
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
    ...errorRoutes,
  ],
})

router.beforeEach((to) => {
  const hasSession = Boolean(getCurrentSession())

  if (to.meta.requiresAuth && !hasSession) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  if (hasSession && (to.name === 'login' || to.name === 'register')) {
    return { name: 'pools-list' }
  }

  return true
})

export default router
