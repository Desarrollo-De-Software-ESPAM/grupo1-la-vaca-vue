import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { landingRoutes } from '../landing.routes'
import LandingPage from '../pages/LandingPage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...landingRoutes,
      { path: '/pools', name: 'pools-list', component: { template: '<div>Pools</div>' } },
      { path: '/pools/new', name: 'pools-create', component: { template: '<div>New</div>' } },
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/register', name: 'register', component: { template: '<div>Register</div>' } },
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' } },
    ],
  })
}

describe('LandingPage integration', () => {
  it('renders hero, preview card, member chips, 3 steps, and navigates to register', async () => {
    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('Hacer la vaca nunca fue tan fácil.')
    expect(wrapper.text()).toContain('Asado fin de semestre')
    expect(wrapper.text()).toContain('Crea tu vaca')
    expect(wrapper.text()).toContain('Invita a tu grupo')
    expect(wrapper.text()).toContain('Divide y celebra')

    const contributeBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Aportar a esta vaca'))
    expect(contributeBtn).toBeDefined()
    await contributeBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/register')
  })
})
