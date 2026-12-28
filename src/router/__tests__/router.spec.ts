import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { login, logout } from '@/modules/auth/services/auth.service'
import router from '../index'
import App from '@/App.vue'

describe('App router integration', () => {
  afterEach(async () => {
    await logout()
    localStorage.clear()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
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

  it('redirects authenticated users away from /login and /register to /pools', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: 'jwt-router-test',
            user: {
              id: 'u1',
              firstName: 'Alex',
              lastName: 'Vázquez',
              identificationNumber: '1312345678',
              email: 'alex@espam.edu.ec',
              phone: null,
              photoUrl: null,
              role: 'user',
              emailVerified: true,
              isBlocked: false,
              createdAt: '2026-01-15T10:00:00.000Z',
              updatedAt: '2026-01-15T10:00:00.000Z',
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      ),
    )

    await login({ email: 'alex@espam.edu.ec', password: 'Password123!' })

    await router.push('/login')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('pools-list')

    await router.push('/register')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('pools-list')
  })

  it('renders NotFoundPage for unknown routes', async () => {
    await router.push('/ruta-que-no-existe')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Página no encontrada')
  })
})
