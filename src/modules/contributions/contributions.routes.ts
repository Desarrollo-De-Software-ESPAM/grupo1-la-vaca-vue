import type { RouteRecordRaw } from 'vue-router'

export const contributionsRoutes: RouteRecordRaw[] = [
  {
    path: '/pools/:id/contribute',
    name: 'contribution-create',
    meta: { requiresAuth: true },
    component: () => import('./pages/ContributionCreatePage.vue'),
  },
]
