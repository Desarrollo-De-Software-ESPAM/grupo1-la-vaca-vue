import { createRouter, createWebHistory } from 'vue-router'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import { poolsRoutes } from '@/modules/pools/pools.routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/pools',
    },
    ...poolsRoutes,
    ...contributionsRoutes,
  ],
})

export default router
