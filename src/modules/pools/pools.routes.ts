import type { RouteRecordRaw } from 'vue-router'

export const poolsRoutes: RouteRecordRaw[] = [
  {
    path: '/pools',
    name: 'pools-list',
    component: () => import('./pages/PoolListPage.vue'),
  },
  {
    path: '/pools/new',
    name: 'pools-create',
    component: () => import('./pages/PoolCreatePage.vue'),
  },
  {
    path: '/pools/:id',
    name: 'pools-detail',
    component: () => import('./pages/PoolDetailPage.vue'),
  },
]
