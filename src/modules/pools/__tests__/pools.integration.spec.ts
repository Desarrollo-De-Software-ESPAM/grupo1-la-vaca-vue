import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { poolsRoutes } from '../pools.routes'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import type { BackendGoalDto } from '../models/pool.model'
import PoolInviteActions from '../components/PoolInviteActions.vue'
import PoolSummary from '../components/PoolSummary.vue'
import PoolListPage from '../pages/PoolListPage.vue'
import PoolDetailPage from '../pages/PoolDetailPage.vue'
import PoolCreatePage from '../pages/PoolCreatePage.vue'

const sampleGoal: BackendGoalDto = {
  id: '550e8400-e29b-41d4-a716-446655440010',
  userId: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Pizza de viernes de estudio',
  description: 'Para el grupo de Desarrollo Web',
  imageUrl: null,
  targetAmount: 50,
  currency: 'USD',
  deadline: '2027-06-01T00:00:00.000Z',
  status: 'open',
  createdAt: '2026-12-20T18:00:00.000Z',
  updatedAt: '2026-12-20T18:00:00.000Z',
}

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
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('PoolInviteActions renders WhatsApp, mailto, and copies share link', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    const wrapper = mount(PoolInviteActions, {
      props: { poolId: 'goal-1', poolName: 'Pizza Viernes' },
    })

    const links = wrapper.findAll('a')
    expect(links[0]?.attributes('href')).toContain('https://wa.me/?text=')
    expect(links[0]?.attributes('href')).toContain('Pizza%20Viernes')
    expect(links[1]?.attributes('href')).toContain('mailto:?subject=')

    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Copiar enlace'))
      ?.trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('¡Enlace copiado!')

    writeText.mockRejectedValueOnce(new Error('denied'))
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('¡Enlace copiado!'))
      ?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('No se pudo copiar el enlace.')

    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    })
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Copiar enlace'))
      ?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('No se pudo copiar automáticamente.')
  })

  it('PoolListPage renders API goals, empty state, error state, and navigates', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([sampleGoal]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 25,
            remainingAmount: 25,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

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

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const emptyWrapper = mount(PoolListPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(emptyWrapper.text()).toContain('Todavía no tienes vacas creadas.')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const errorWrapper = mount(PoolListPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(errorWrapper.text()).toContain('Unauthorized')
  })

  it('PoolDetailPage renders pool details, missing state, error state, and navigates', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(sampleGoal), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 20,
            remainingAmount: 30,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 20,
            remainingAmount: 30,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Pizza de viernes de estudio')

    const contributeBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Registrar aporte'))
    await contributeBtn?.trigger('click')
    await vi.waitFor(() => {
      expect(router.currentRoute.value.path).toBe(`/pools/${sampleGoal.id}/contribute`)
    })

    const backBtn = wrapper.findAll('button').find((b) => b.text().includes('Volver'))
    await backBtn?.trigger('click')
    await vi.waitFor(() => {
      expect(router.currentRoute.value.path).toBe('/pools')
    })

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const missingRouter = makeRouter()
    await missingRouter.push('/pools/no-existe')
    await missingRouter.isReady()
    const missingWrapper = mount(PoolDetailPage, { global: { plugins: [missingRouter] } })
    await flushPromises()
    expect(missingWrapper.text()).toContain('Vaca no encontrada')
  })

  it('PoolCreatePage validates fields, handles API error, creates a goal, and navigates', async () => {
    const router = makeRouter()
    await router.push('/pools/new')
    await router.isReady()

    const wrapper = mount(PoolCreatePage, { global: { plugins: [router] } })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa un nombre para la vaca.')
    expect(wrapper.text()).toContain('Describe brevemente el objetivo.')
    expect(wrapper.text()).toContain('La meta debe ser mayor a 0.')
    expect(wrapper.text()).toContain('Selecciona una fecha límite.')

    await wrapper.get('#pool-name').setValue('ab')
    await wrapper.get('#pool-deadline').setValue('2020-01-01')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('El nombre debe tener al menos 3 caracteres.')
    expect(wrapper.text()).toContain('La fecha límite debe ser futura.')

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Server error' }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(sampleGoal), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        }),
      )

    await wrapper.get('#pool-name').setValue('Nueva vaca test')
    await wrapper.get('#pool-description').setValue('Prueba integración')
    await wrapper.get('#pool-goal').setValue('75')
    await wrapper.get('#pool-currency').setValue('EUR')
    await wrapper.get('#pool-deadline').setValue('2028-06-01')

    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Server error')

    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(`/pools/${sampleGoal.id}`)
  })
})
