import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { poolsRoutes } from '../pools.routes'
import { contributionsRoutes } from '@/modules/contributions/contributions.routes'
import { clearNotifications, notifications } from '@/shared/notifications'
import type { BackendGoalDto } from '../models/pool.model'
import PoolInviteActions from '../components/PoolInviteActions.vue'
import PoolSummary from '../components/PoolSummary.vue'
import EmojiPicker from '../components/EmojiPicker.vue'
import PoolListPage from '../pages/PoolListPage.vue'
import PoolDetailPage from '../pages/PoolDetailPage.vue'
import PoolCreatePage from '../pages/PoolCreatePage.vue'
import PoolEditPage from '../pages/PoolEditPage.vue'
import PoolJoinPage from '../pages/PoolJoinPage.vue'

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

    const closed = mount(PoolSummary, {
      props: {
        pool: {
          id: '4',
          name: 'Paseo cerrado',
          description: 'Desc',
          goalAmount: 100,
          collectedAmount: 60,
          contributionsCount: 2,
          status: 'closed',
          createdAt: '2026-12-01T00:00:00Z',
        },
      },
    })
    expect(closed.text()).toContain('Cerrada')
  })
})

describe('Pools pages integration', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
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
        new Response(JSON.stringify({ ...sampleGoal, inviteCode: 'cb2a1f9e6d3b' }), {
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
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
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

  it('PoolDetailPage lets the owner approve and reject pending contributions', async () => {
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-owner',
        user: {
          id: sampleGoal.userId,
          name: 'Owner User',
          firstName: 'Owner',
          lastName: 'User',
          identificationNumber: '123456',
          email: 'owner@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    clearNotifications()

    const { getCurrentSession, logout } = await import('@/modules/auth/services/auth.service')
    await logout()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-owner',
        user: {
          id: sampleGoal.userId,
          name: 'Owner User',
          firstName: 'Owner',
          lastName: 'User',
          identificationNumber: '123456',
          email: 'owner@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

    const pendingApprove = {
      id: 'contrib-1',
      goalId: sampleGoal.id,
      userId: 'member-1',
      amount: 15,
      paymentMethod: 'transfer',
      status: 'pending',
      createdAt: '2026-12-27T10:00:00.000Z',
      updatedAt: '2026-12-27T10:00:00.000Z',
    }
    const pendingReject = {
      id: 'contrib-2',
      goalId: sampleGoal.id,
      userId: 'member-2',
      amount: 10,
      paymentMethod: 'cash',
      status: 'pending',
      createdAt: '2026-12-27T11:00:00.000Z',
      updatedAt: '2026-12-27T11:00:00.000Z',
    }

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleGoal, inviteCode: 'cb2a1f9e6d3b' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingApprove, pendingReject],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingApprove, pendingReject],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      // GET /goals/:id/members
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      // PATCH approve
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...pendingApprove, status: 'approved' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      // Refresh goal after approve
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
            approvedTotal: 15,
            remainingAmount: 35,
            contributions: [{ ...pendingApprove, status: 'approved' }, pendingReject],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      // PATCH reject
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...pendingReject, status: 'rejected' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Pendiente')
    expect(wrapper.findAll('button').filter((b) => b.text() === 'Aprobar')).toHaveLength(2)

    const approveBtn = wrapper.findAll('button').find((b) => b.text() === 'Aprobar')
    await approveBtn?.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Aprobado')
    expect(notifications.value.some((n) => n.message.includes('Aporte aprobado'))).toBe(true)

    const rejectBtn = wrapper.findAll('button').find((b) => b.text() === 'Rechazar')
    await rejectBtn?.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Rechazado')
    expect(notifications.value.some((n) => n.message.includes('Aporte rechazado'))).toBe(true)

    await logout()
    clearNotifications()
  })

  it('PoolDetailPage shows error toast when approving a contribution fails', async () => {
    const { getCurrentSession, logout } = await import('@/modules/auth/services/auth.service')
    await logout()
    clearNotifications()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-owner',
        user: {
          id: sampleGoal.userId,
          name: 'Owner User',
          firstName: 'Owner',
          lastName: 'User',
          identificationNumber: '123456',
          email: 'owner@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

    const pendingContribution = {
      id: 'contrib-err',
      goalId: sampleGoal.id,
      userId: 'member-1',
      amount: 10,
      paymentMethod: 'transfer',
      status: 'pending',
      createdAt: '2026-12-27T10:00:00.000Z',
      updatedAt: '2026-12-27T10:00:00.000Z',
    }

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
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingContribution],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingContribution],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      // GET /goals/:id/members
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Forbidden review' }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()

    await wrapper.findAll('button').find((b) => b.text() === 'Aprobar')?.trigger('click')
    await flushPromises()

    expect(notifications.value.some((n) => n.message.includes('Forbidden review'))).toBe(true)

    await logout()
    clearNotifications()
  })

  it('PoolDetailPage hides approve/reject buttons for non-owners and handles review errors', async () => {
    const { getCurrentSession, logout } = await import('@/modules/auth/services/auth.service')
    await logout()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-member',
        user: {
          id: 'different-user-id',
          name: 'Member User',
          firstName: 'Member',
          lastName: 'User',
          identificationNumber: '654321',
          email: 'member@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

    const pendingContribution = {
      id: 'contrib-3',
      goalId: sampleGoal.id,
      userId: 'member-1',
      amount: 20,
      paymentMethod: 'card',
      status: 'pending',
      createdAt: '2026-12-27T12:00:00.000Z',
      updatedAt: '2026-12-27T12:00:00.000Z',
    }

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleGoal, inviteCode: 'cb2a1f9e6d3b' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingContribution],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [pendingContribution],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Pendiente')
    expect(wrapper.findAll('button').filter((b) => b.text() === 'Aprobar')).toHaveLength(0)
    expect(wrapper.findAll('button').filter((b) => b.text() === 'Rechazar')).toHaveLength(0)

    await logout()
  })

  it('PoolJoinPage joins a pool by inviteCode and handles 404/409/400 errors', async () => {
    clearNotifications()
    const goalWithInvite: BackendGoalDto = { ...sampleGoal, inviteCode: 'cb2a1f9e6d3b' }

    const router = makeRouter()
    await router.push('/join/CB2A1F9E6D3B')
    await router.isReady()

    const wrapper = mount(PoolJoinPage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('CB2A1F9E6D3B')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('no es válido')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Conflict' }), {
        status: 409,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Ya eres miembro')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Closed' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('ya no está abierta')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Unexpected API failure' }), {
        status: 500,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Unexpected API failure')

    fetchMock.mockRejectedValueOnce(new Error('Network down'))
    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Network down')

    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goal: goalWithInvite,
            member: {
              id: 'gm-1',
              goalId: sampleGoal.id,
              userId: 'user-2',
              role: 'member',
              joinedAt: '2026-12-28T10:00:00.000Z',
            },
          }),
          { status: 201, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(goalWithInvite), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    await wrapper.findAll('button').find((b) => b.text().includes('Confirmar y unirme'))?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(`/pools/${sampleGoal.id}`)
    expect(notifications.value.some((n) => n.message.includes('Te uniste'))).toBe(true)

    await router.push('/join/CB2A1F9E6D3B')
    await wrapper.findAll('button').find((b) => b.text().includes('Ir a mis vacas'))?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/pools')

    clearNotifications()
  })

  it('PoolDetailPage renders members list with role and contribution status badges', async () => {
    const membersPayload = [
      {
        id: 'gm-1',
        goalId: sampleGoal.id,
        userId: sampleGoal.userId,
        role: 'owner',
        joinedAt: '2026-12-27T00:00:00.000Z',
        firstName: 'Ana',
        lastName: 'Pérez',
        email: 'ana@example.com',
        photoUrl: null,
      },
      {
        id: 'gm-2',
        goalId: sampleGoal.id,
        userId: 'member-pending',
        role: 'member',
        joinedAt: '2026-12-27T01:00:00.000Z',
        firstName: 'Luis',
        lastName: 'Gómez',
        email: 'luis@example.com',
        photoUrl: null,
      },
      {
        id: 'gm-3',
        goalId: sampleGoal.id,
        userId: 'member-none',
        role: 'member',
        joinedAt: '2026-12-27T02:00:00.000Z',
        email: 'sin-nombre@example.com',
        photoUrl: null,
      },
    ]

    const contribsPayload = [
      {
        id: 'c-1',
        goalId: sampleGoal.id,
        userId: sampleGoal.userId,
        amount: 25,
        paymentMethod: 'transfer',
        status: 'approved',
        createdAt: '2026-12-27T10:00:00.000Z',
        updatedAt: '2026-12-27T10:00:00.000Z',
      },
      {
        id: 'c-2',
        goalId: sampleGoal.id,
        userId: 'member-pending',
        amount: 10,
        paymentMethod: 'cash',
        status: 'pending',
        createdAt: '2026-12-27T11:00:00.000Z',
        updatedAt: '2026-12-27T11:00:00.000Z',
      },
    ]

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
            approvedTotal: 25,
            remainingAmount: 25,
            contributions: contribsPayload,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 25,
            remainingAmount: 25,
            contributions: contribsPayload,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(membersPayload), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Miembros (3)')
    expect(wrapper.text()).toContain('Ana Pérez')
    expect(wrapper.text()).toContain('Creador')
    expect(wrapper.text()).toContain('Aportó')
    expect(wrapper.text()).toContain('Luis Gómez')
    expect(wrapper.text()).toContain('Aporte pendiente')
    expect(wrapper.text()).toContain('sin-nombre@example.com')
    expect(wrapper.text()).toContain('Sin aporte')
  })

  it('EmojiPicker opens on click, selects preset/custom emojis, and closes on Escape or outside click', async () => {
    const wrapper = mount(EmojiPicker, {
      props: { modelValue: '🐄' },
      attachTo: document.body,
    })

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    await wrapper.get('.emoji-picker__trigger').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

    await wrapper.get('[aria-label="Elegir ✈️"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['✈️'])
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    await wrapper.get('.emoji-picker__trigger').trigger('click')
    await wrapper.get('.emoji-picker__custom-input').setValue(' 🎸 ')
    await wrapper.get('.emoji-picker__custom-btn').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['🎸'])

    await wrapper.get('.emoji-picker__trigger').trigger('click')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    await wrapper.get('.emoji-picker__trigger').trigger('click')
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    wrapper.unmount()
  })

  it('PoolEditPage validates minimum collected amount, updates a pool, and blocks non-owners', async () => {
    const { getCurrentSession, logout } = await import('@/modules/auth/services/auth.service')
    await logout()
    clearNotifications()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-owner',
        user: {
          id: sampleGoal.userId,
          name: 'Owner User',
          firstName: 'Owner',
          lastName: 'User',
          identificationNumber: '123456',
          email: 'owner@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleGoal, emoji: '🍕' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            goalId: sampleGoal.id,
            targetAmount: 50,
            approvedTotal: 30,
            remainingAmount: 20,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}/edit`)
    await router.isReady()

    const wrapper = mount(PoolEditPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Editar vaca')

    await wrapper.get('#edit-pool-goal').setValue('20')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('no puede ser menor a lo ya recaudado')

    await wrapper.get('#edit-pool-name').setValue('')
    await wrapper.get('#edit-pool-description').setValue('')
    await wrapper.get('#edit-pool-goal').setValue('0')
    await wrapper.get('#edit-pool-deadline').setValue('')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa un nombre')
    expect(wrapper.text()).toContain('Describe brevemente')
    expect(wrapper.text()).toContain('mayor a 0')
    expect(wrapper.text()).toContain('Selecciona una fecha límite')

    await wrapper.get('#edit-pool-name').setValue('ab')
    await wrapper.get('#edit-pool-deadline').setValue('2020-01-01')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('al menos 3 caracteres')
    expect(wrapper.text()).toContain('debe ser futura')

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Update failed' }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleGoal, name: 'Pizza editada', targetAmount: 80 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
    await wrapper.get('#edit-pool-name').setValue('Pizza editada')
    await wrapper.get('#edit-pool-description').setValue('Descripción actualizada')
    await wrapper.get('#edit-pool-goal').setValue('80')
    await wrapper.get('#edit-pool-deadline').setValue('2028-06-01')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Update failed')

    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe(`/pools/${sampleGoal.id}`)
    expect(notifications.value.some((n) => n.message.includes('actualizada'))).toBe(true)

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const missingEditRouter = makeRouter()
    await missingEditRouter.push('/pools/missing-id/edit')
    await missingEditRouter.isReady()
    const missingEditWrapper = mount(PoolEditPage, { global: { plugins: [missingEditRouter] } })
    await flushPromises()
    expect(missingEditWrapper.text()).toContain('Vaca no encontrada')
    await missingEditWrapper.findAll('button').find((b) => b.text().includes('Ir a mis vacas'))?.trigger('click')
    await flushPromises()
    expect(missingEditRouter.currentRoute.value.path).toBe('/pools')

    await logout()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-outsider',
        user: {
          id: 'outsider-id',
          name: 'Outsider',
          firstName: 'Out',
          lastName: 'Sider',
          identificationNumber: '999999',
          email: 'out@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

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
            approvedTotal: 0,
            remainingAmount: 50,
            contributions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )

    const blockedRouter = makeRouter()
    await blockedRouter.push(`/pools/${sampleGoal.id}/edit`)
    await blockedRouter.isReady()
    const blockedWrapper = mount(PoolEditPage, { global: { plugins: [blockedRouter] } })
    await flushPromises()
    expect(blockedWrapper.text()).toContain('No puedes editar esta vaca')

    await logout()
    clearNotifications()
  })

  it('PoolDetailPage groups Editar and Cerrar vaca in ActionToolbar and closes logically', async () => {
    const { getCurrentSession, logout } = await import('@/modules/auth/services/auth.service')
    await logout()
    clearNotifications()
    localStorage.setItem(
      'la-vaca-session',
      JSON.stringify({
        token: 'jwt-owner',
        user: {
          id: sampleGoal.userId,
          name: 'Owner User',
          firstName: 'Owner',
          lastName: 'User',
          identificationNumber: '123456',
          email: 'owner@correo.com',
          photoUrl: null,
          role: 'user',
          emailVerified: true,
          isBlocked: false,
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      }),
    )
    getCurrentSession()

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
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push(`/pools/${sampleGoal.id}`)
    await router.isReady()

    const wrapper = mount(PoolDetailPage, {
      global: { plugins: [router] },
      attachTo: document.body,
    })
    await flushPromises()

    const toolbar = wrapper.get('[role="toolbar"]')
    expect(toolbar.text()).toContain('Volver a mis vacas')
    expect(toolbar.text()).toContain('Editar')
    expect(toolbar.text()).toContain('Cerrar vaca')
    expect(wrapper.find('.pool-summary__footer').text()).not.toContain('Editar')

    // Open and cancel dialog
    await toolbar.findAll('button').find((b) => b.text() === 'Cerrar vaca')?.trigger('click')
    await flushPromises()
    let dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]')
    expect(dialog).not.toBeNull()
    dialog!.querySelectorAll<HTMLButtonElement>('button')[0]?.click()
    await flushPromises()
    expect(document.body.querySelector('[role="alertdialog"]')).toBeNull()

    // Error on close shows error toast
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Close forbidden' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await toolbar.findAll('button').find((b) => b.text() === 'Cerrar vaca')?.trigger('click')
    await flushPromises()
    dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]')
    expect(dialog).not.toBeNull()
    dialog!.querySelectorAll<HTMLButtonElement>('button')[1]?.click()
    await flushPromises()
    expect(notifications.value.some((n) => n.message.includes('Close forbidden'))).toBe(true)

    // Success on close updates pool status to closed and keeps collected amount
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ...sampleGoal, status: 'closed' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]')
    expect(dialog).not.toBeNull()
    dialog!.querySelectorAll<HTMLButtonElement>('button')[1]?.click()
    await flushPromises()
    expect(notifications.value.some((n) => n.message.includes('Vaca cerrada'))).toBe(true)
    expect(wrapper.text()).toContain('Cerrada')
    expect(wrapper.text()).toContain('$20')
    expect(wrapper.get('[role="toolbar"]').text()).not.toContain('Editar')
    expect(wrapper.get('[role="toolbar"]').text()).not.toContain('Cerrar vaca')
    expect(wrapper.find('.pool-summary__footer').text()).not.toContain('Registrar aporte')

    wrapper.unmount()
    await logout()
    clearNotifications()
  })
})
