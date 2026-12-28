import type { RouteRecordRaw } from 'vue-router'

export const profileRoutes: RouteRecordRaw[] = [
  {
    path: '/profile',
    name: 'profile',
    meta: { requiresAuth: true },
    component: () => import('./pages/ProfilePage.vue'),
  },
]
