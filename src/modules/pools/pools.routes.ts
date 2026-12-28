import type { RouteRecordRaw } from 'vue-router'

export const poolsRoutes: RouteRecordRaw[] = [
  {
    path: '/pools',
    name: 'pools-list',
    meta: { requiresAuth: true },
    component: () => import('./pages/PoolListPage.vue'),
  },
  {
    path: '/pools/new',
    name: 'pools-create',
    meta: { requiresAuth: true },
    component: () => import('./pages/PoolCreatePage.vue'),
  },
  {
    path: '/pools/:id',
    name: 'pools-detail',
    meta: { requiresAuth: true },
    component: () => import('./pages/PoolDetailPage.vue'),
  },
  {
    path: '/join/:inviteCode',
    name: 'pools-join',
    meta: { requiresAuth: true },
    component: () => import('./pages/PoolJoinPage.vue'),
  },
]
