import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { contributionsRoutes } from '../contributions.routes'
import ContributionCreatePage from '../pages/ContributionCreatePage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...contributionsRoutes,
      { path: '/', name: 'landing', component: { template: '<div>Home</div>' } },
      { path: '/pools', name: 'pools-list', component: { template: '<div>Pools</div>' } },
      { path: '/pools/new', name: 'pools-create', component: { template: '<div>New</div>' } },
      { path: '/pools/:id', name: 'pools-detail', component: { template: '<div>Detail</div>' } },
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' } },
    ],
  })
}

describe('ContributionCreatePage integration', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('loads pool context, validates fields, submits contribution, and redirects back', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'pool-2',
            userId: 'user-1',
            name: 'Fondo para el paseo de la U',
            description: 'Salida académica',
            imageUrl: null,
            targetAmount: 250,
            currency: 'USD',
            deadline: '2027-06-01T00:00:00.000Z',
            status: 'open',
            createdAt: '2026-12-18T14:30:00.000Z',
            updatedAt: '2026-12-18T14:30:00.000Z',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: 'pool-2',
            targetAmount: 250,
            approvedTotal: 180,
            remainingAmount: 70,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    const router = makeRouter()
    await router.push('/pools/pool-2/contribute')
    await router.isReady()

    const wrapper = mount(ContributionCreatePage, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Aportando a: Fondo para el paseo de la U')

    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa el nombre de quien aporta.')
    expect(wrapper.text()).toContain('El monto debe ser mayor a 0.')

    await wrapper.get('#contributor-name').setValue('Elena')
    await wrapper.get('#contribution-amount').setValue('15')
    await wrapper.get('#contribution-note').setValue('Transferencia')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/pools/pool-2')
  })

  it('navigates back when clicking cancel', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const router = makeRouter()
    await router.push('/pools/pool-1/contribute')
    await router.isReady()

    const wrapper = mount(ContributionCreatePage, { global: { plugins: [router] } })
    await flushPromises()
    const cancelBtn = wrapper.findAll('button').find((b) => b.text().includes('Cancelar'))
    await cancelBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/pools/pool-1')
  })
})
