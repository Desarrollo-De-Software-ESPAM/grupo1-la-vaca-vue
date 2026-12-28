import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { poolsRoutes } from '../pools.routes'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import PoolSummary from '../components/PoolSummary.vue'
import PoolListPage from '../pages/PoolListPage.vue'
import PoolDetailPage from '../pages/PoolDetailPage.vue'
import PoolCreatePage from '../pages/PoolCreatePage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...poolsRoutes,
      ...contributionsRoutes,
      { path: '/', name: 'landing', component: { template: '<div>Home</div>' } },
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' } },
    ],
  })
}

describe('PoolSummary', () => {
  it('shows Meta cumplida, ¡Casi listo!, and Activa badges according to status and ratio', () => {
    const completed = mount(PoolSummary, {
      props: {
        pool: {
          id: '1',
          name: 'Regalo',
          description: 'Desc',
          goalAmount: 60,
          collectedAmount: 60,
          contributionsCount: 4,
          status: 'completed',
          emoji: '🎁',
          createdAt: '2026-12-01T00:00:00Z',
        },
      },
    })
    expect(completed.text()).toContain('Meta cumplida')

    const almost = mount(PoolSummary, {
      props: {
        pool: {
          id: '2',
          name: 'Pizza',
          description: 'Desc',
          goalAmount: 50,
          collectedAmount: 45,
          contributionsCount: 3,
          status: 'active',
          createdAt: '2026-12-01T00:00:00Z',
        },
      },
    })
    expect(almost.text()).toContain('¡Casi listo!')

    const active = mount(PoolSummary, {
      props: {
        pool: {
          id: '3',
          name: 'Paseo',
          description: 'Desc',
          goalAmount: 100,
          collectedAmount: 20,
          contributionsCount: 1,
          status: 'active',
          createdAt: '2026-12-01T00:00:00Z',
        },
      },
    })
    expect(active.text()).toContain('Activa')
  })
})

describe('Pools pages integration', () => {
  it('PoolListPage renders seeded pools and navigates to create and detail', async () => {
    const router = makeRouter()
    await router.push('/pools')
    await router.isReady()

    const wrapper = mount(PoolListPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Mis vacas')
    expect(wrapper.text()).toContain('Pizza de viernes de estudio')

    const createBtn = wrapper.findAll('button').find((b) => b.text().includes('Iniciar una vaca'))
    await createBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/pools/new')

    await router.push('/pools')
    await flushPromises()
    const detailBtn = wrapper.findAll('section button')[0]
    await detailBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toMatch(/^\/pools\//)
  })

  it('PoolDetailPage renders pool details, contributions, missing state, and navigates', async () => {
    const router = makeRouter()
    await router.push('/pools/pool-1')
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Pizza de viernes de estudio')
    expect(wrapper.text()).toContain('Mateo')

    const contributeBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Registrar aporte'))
    expect(contributeBtn).toBeDefined()
    await contributeBtn?.trigger('click')
    await vi.waitFor(() => {
      expect(router.currentRoute.value.path).toBe('/pools/pool-1/contribute')
    })

    const backBtn = wrapper.findAll('button').find((b) => b.text().includes('Volver'))
    await backBtn?.trigger('click')
    await vi.waitFor(() => {
      expect(router.currentRoute.value.path).toBe('/pools')
    })

    const missingRouter = makeRouter()
    await missingRouter.push('/pools/no-existe')
    await missingRouter.isReady()
    const missingWrapper = mount(PoolDetailPage, { global: { plugins: [missingRouter] } })
    await flushPromises()
    expect(missingWrapper.text()).toContain('Vaca no encontrada')
  })

  it('PoolCreatePage validates fields, creates a pool, and navigates to its detail', async () => {
    const router = makeRouter()
    await router.push('/pools/new')
    await router.isReady()

    const wrapper = mount(PoolCreatePage, { global: { plugins: [router] } })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa un nombre para la vaca.')
    expect(wrapper.text()).toContain('Describe brevemente el objetivo.')
    expect(wrapper.text()).toContain('La meta debe ser mayor a 0.')

    await wrapper.get('#pool-name').setValue('Nueva vaca test')
    await wrapper.get('#pool-description').setValue('Prueba integración')
    await wrapper.get('#pool-goal').setValue('75')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.path).toMatch(/^\/pools\/pool-/)
  })
})
