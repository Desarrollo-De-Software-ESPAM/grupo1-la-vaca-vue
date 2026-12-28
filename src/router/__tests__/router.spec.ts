import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { logout } from '@/modules/auth/services/auth.service'
import router from '../index'
import App from '@/App.vue'

describe('App router integration', () => {
  afterEach(async () => {
    await logout()
    localStorage.clear()
  })

  it('registers all domain routes and renders LandingPage on / without auth', async () => {
    await router.push('/')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/')

    const routePaths = router.getRoutes().map((r) => r.path)
    expect(routePaths).toContain('/')
    expect(routePaths).toContain('/pools')
    expect(routePaths).toContain('/pools/new')
    expect(routePaths).toContain('/pools/:id')
    expect(routePaths).toContain('/pools/:id/contribute')
    expect(routePaths).toContain('/login')
    expect(routePaths).toContain('/register')
    expect(routePaths).toContain('/profile')
    expect(routePaths).toContain('/:pathMatch(.*)*')

    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Hacer la vaca nunca fue tan fácil.')
  })

  it('redirects unauthenticated users from private routes to /login with redirect query', async () => {
    await router.push('/pools')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/pools')

    await router.push('/profile')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/profile')
  })

  it('renders NotFoundPage for unknown routes', async () => {
    await router.push('/ruta-que-no-existe')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Página no encontrada')
  })
})
