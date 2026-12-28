import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { login, logout } from '@/modules/auth/services/auth.service'
import { landingRoutes } from '../landing.routes'
import LandingPage from '../pages/LandingPage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...landingRoutes,
      { path: '/pools', name: 'pools-list', component: { template: '<div>Pools</div>' } },
      { path: '/pools/new', name: 'pools-create', component: { template: '<div>New</div>' } },
      { path: '/pools/:id', name: 'pools-detail', component: { template: '<div>Detail</div>' } },
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' } },
    ],
  })
}

describe('LandingPage integration', () => {
  const fetchMock = vi.fn<typeof fetch>()

  enableAutoUnmount(afterEach)

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
  })

  afterEach(async () => {
    await logout()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('renders public demo cards and Ingresar button when unauthenticated', async () => {
    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.find('a[href="#como-funciona"]').exists()).toBe(true)
    expect(wrapper.find('a[href="#para-la-u"]').exists()).toBe(true)
    expect(wrapper.find('a[href="#preguntas"]').exists()).toBe(true)
    expect(wrapper.get('header').text()).not.toContain('Proyectos')
    expect(wrapper.get('footer').text()).not.toContain('Proyectos')
    expect(wrapper.text()).toContain('Ingresar')
    expect(wrapper.text()).toContain('Crear cuenta')
    expect(wrapper.get('footer').text()).toContain('Ingresar')
    expect(wrapper.get('.landing-hero__cta').attributes('href')).toBe(
      '/register?redirect=/pools/new',
    )
    expect(wrapper.text()).toContain('Pizza de viernes de estudio')
    expect(wrapper.text()).toContain('Fondo para el paseo de la U')
    expect(wrapper.text()).toContain('Mateo')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows user avatar menu and empty state when authenticated with no active pools', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: 'jwt-landing-token',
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
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    await login({ email: 'alex@espam.edu.ec', password: 'Password123!' })

    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.get('header').text()).not.toContain('Ingresar')
    expect(wrapper.get('header').text()).toContain('Proyectos')
    expect(wrapper.get('footer').text()).not.toContain('Ingresar')
    expect(wrapper.get('footer').text()).toContain('Proyectos')
    expect(wrapper.get('button.user-menu__trigger').text()).toBe('A')
    expect(wrapper.text()).toContain('Aún no tienes vacas activas')
    expect(wrapper.text()).toContain('Crear mi primera vaca')
  })

  it('shows real DB pools in hero cards when authenticated with active pools', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: 'jwt-landing-token',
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
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 'goal-1',
              userId: 'u1',
              name: 'Viaje real DB',
              description: 'Desc',
              imageUrl: null,
              targetAmount: 100,
              currency: 'USD',
              deadline: '2027-06-01T00:00:00.000Z',
              status: 'open',
              createdAt: '2026-12-20T18:00:00.000Z',
              updatedAt: '2026-12-20T18:00:00.000Z',
            },
            {
              id: 'goal-2',
              userId: 'u1',
              name: 'Segunda vaca DB',
              description: 'Desc',
              imageUrl: null,
              targetAmount: 60,
              currency: 'USD',
              deadline: '2027-06-01T00:00:00.000Z',
              status: 'open',
              createdAt: '2026-12-20T18:00:00.000Z',
              updatedAt: '2026-12-20T18:00:00.000Z',
            },
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: 'goal-1',
            targetAmount: 100,
            approvedTotal: 40,
            remainingAmount: 60,
            contributions: [{ id: 'c1' }],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: 'goal-2',
            targetAmount: 60,
            approvedTotal: 15,
            remainingAmount: 45,
            contributions: [{ id: 'c2' }],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: 'goal-1',
            targetAmount: 100,
            approvedTotal: 40,
            remainingAmount: 60,
            contributions: [
              {
                id: 'c1',
                goalId: 'goal-1',
                userId: 'u2',
                amount: 15,
                paymentMethod: 'cash',
                status: 'approved',
                createdAt: '2026-12-21T10:00:00.000Z',
              },
              {
                id: 'c0',
                goalId: 'goal-1',
                userId: 'u3',
                amount: 25,
                paymentMethod: 'transfer',
                status: 'approved',
                createdAt: '2026-12-22T10:00:00.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 'm1',
              goalId: 'goal-1',
              userId: 'u1',
              role: 'owner',
              joinedAt: '2026-12-20T18:00:00.000Z',
              firstName: 'Alex',
              lastName: 'Vázquez',
            },
            {
              id: 'm2',
              goalId: 'goal-1',
              userId: 'u3',
              role: 'member',
              joinedAt: '2026-12-20T19:00:00.000Z',
              firstName: 'Silvana',
              lastName: 'Salazar',
            },
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    await login({ email: 'alex@espam.edu.ec', password: 'Password123!' })

    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.get('#demo').text()).toContain('Viaje real DB')
    expect(wrapper.get('#demo').text()).toContain('Segunda vaca DB')
    expect(wrapper.get('#demo').text()).toContain('+$25')
    expect(wrapper.get('#demo').text()).toContain('Silvana')
    expect(wrapper.get('#demo').text()).toContain('aportó')
    expect(wrapper.get('#demo').text()).not.toContain('Pizza de viernes de estudio')
  })

  it('hides the latest contribution toast when contributions fetch fails or pool has only rejected entries', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: 'jwt-landing-token',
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
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 'goal-1',
              userId: 'u1',
              name: 'Viaje real DB',
              description: 'Desc',
              imageUrl: null,
              targetAmount: 100,
              currency: 'USD',
              deadline: '2027-06-01T00:00:00.000Z',
              status: 'open',
              createdAt: '2026-12-20T18:00:00.000Z',
              updatedAt: '2026-12-20T18:00:00.000Z',
            },
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: 'goal-1',
            targetAmount: 100,
            approvedTotal: 0,
            remainingAmount: 100,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'error' }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }))

    await login({ email: 'alex@espam.edu.ec', password: 'Password123!' })

    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.get('#demo').text()).toContain('Viaje real DB')
    expect(wrapper.find('.landing-visual__toast').exists()).toBe(false)
  })
})
