import { describe, expect, it } from 'vitest'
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
  it('loads pool context, validates fields, submits contribution, and redirects back', async () => {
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
