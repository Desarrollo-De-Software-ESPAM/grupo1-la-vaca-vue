import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { profileRoutes } from '../profile.routes'
import { logout } from '@/modules/auth/services/auth.service'
import ProfilePage from '../pages/ProfilePage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...profileRoutes,
      { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
      { path: '/register', name: 'register', component: { template: '<div>Register</div>' } },
    ],
  })
}

describe('ProfilePage integration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })

  afterEach(async () => {
    const p = logout()
    await vi.runAllTimersAsync()
    await p
    vi.useRealTimers()
  })

  it('loads profile, updates fields, shows error on empty name, and logs out', async () => {
    const router = makeRouter()
    await router.push('/profile')
    await router.isReady()

    const wrapper = mount(ProfilePage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('Cargando perfil...')

    await vi.runAllTimersAsync()
    await flushPromises()
    expect(wrapper.text()).toContain('Mi perfil')
    expect(wrapper.text()).toContain('Alex Vázquez')

    await wrapper.get('#profile-name').setValue('Alex Updated')
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(wrapper.text()).toContain('Perfil actualizado correctamente.')

    await wrapper.get('#profile-name').setValue('   ')
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(wrapper.text()).toContain('El nombre no puede estar vacío.')

    const logoutBtn = wrapper.findAll('button').find((b) => b.text().includes('Cerrar sesión'))
    await logoutBtn?.trigger('click')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/login')
  })
})
