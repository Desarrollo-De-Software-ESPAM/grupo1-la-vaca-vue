import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { profileRoutes } from '../profile.routes'
import { logout } from '@/modules/auth/services/auth.service'
import ProfilePage from '../pages/ProfilePage.vue'

const sampleUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  firstName: 'Alex',
  lastName: 'Vázquez',
  identificationNumber: '1312345678',
  email: 'alex.vazquez@espam.edu.ec',
  phone: '+593 99 000 0000',
  photoUrl: null,
  role: 'user',
  emailVerified: true,
  isBlocked: false,
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
}

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...profileRoutes,
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/pools', name: 'pools-list', component: { template: '<div>Pools</div>' } },
    ],
  })
}

describe('ProfilePage integration', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
  })

  afterEach(async () => {
    await logout()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('loads profile, updates fields, shows validation error, and logs out', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(sampleUser), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleUser, firstName: 'Alex Updated' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push('/profile')
    await router.isReady()

    const wrapper = mount(ProfilePage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('Cargando perfil...')

    await flushPromises()
    expect(wrapper.text()).toContain('Mi perfil')
    expect(wrapper.text()).toContain('Alex Vázquez')

    await wrapper.get('#profile-first-name').setValue('Alex Updated')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Perfil actualizado correctamente.')

    await wrapper.get('#profile-first-name').setValue('   ')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Los nombres no pueden estar vacíos.')

    const logoutBtn = wrapper.findAll('button').find((b) => b.text().includes('Cerrar sesión'))
    await logoutBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('shows error alert when loading profile fails', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const router = makeRouter()
    await router.push('/profile')
    await router.isReady()

    const wrapper = mount(ProfilePage, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Unauthorized')
  })

  it('toggles password editing, validates confirmation mismatch, and updates password', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(sampleUser), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Password updated successfully' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const router = makeRouter()
    await router.push('/profile')
    await router.isReady()

    const wrapper = mount(ProfilePage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.get('#profile-password-masked').attributes('disabled')).toBeDefined()

    const editBtn = wrapper.findAll('button').find((b) => b.text().includes('Editar contraseña'))
    await editBtn?.trigger('click')

    const passwordForm = wrapper.findAll('form')[1]!
    await wrapper.get('#profile-current-password').setValue('OldPassword123')
    await wrapper.get('#profile-new-password').setValue('NewPassword456')
    await wrapper.get('#profile-confirm-password').setValue('Different456')
    await passwordForm.trigger('submit')
    expect(wrapper.text()).toContain('La confirmación no coincide con la nueva contraseña.')

    await wrapper.get('#profile-confirm-password').setValue('NewPassword456')
    await passwordForm.trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Contraseña actualizada correctamente.')
    expect(wrapper.find('#profile-password-masked').exists()).toBe(true)
  })
})
