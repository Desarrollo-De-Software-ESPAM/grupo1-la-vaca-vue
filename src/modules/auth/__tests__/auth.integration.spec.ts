import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { authRoutes } from '../auth.routes'
import { logout } from '../services/auth.service'
import LoginPage from '../pages/LoginPage.vue'
import RegisterPage from '../pages/RegisterPage.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      ...authRoutes,
      { path: '/profile', name: 'profile', component: { template: '<div>Profile</div>' } },
    ],
  })
}

describe('Auth pages integration', () => {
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

  it('LoginPage shows error on invalid credentials and redirects on success', async () => {
    const router = makeRouter()
    await router.push('/login')
    await router.isReady()

    const wrapper = mount(LoginPage, { global: { plugins: [router] } })
    await wrapper.get('#login-email').setValue('bad@espam.edu.ec')
    await wrapper.get('#login-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(wrapper.text()).toContain('Credenciales inválidas')

    await wrapper.get('#login-email').setValue('alex.vazquez@espam.edu.ec')
    await wrapper.get('#login-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/profile')
  })

  it('RegisterPage validates form, shows duplicate error, and registers new user', async () => {
    const router = makeRouter()
    await router.push('/register')
    await router.isReady()

    const wrapper = mount(RegisterPage, { global: { plugins: [router] } })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa tu nombre completo.')
    expect(wrapper.text()).toContain('Ingresa tu correo electrónico.')
    expect(wrapper.text()).toContain('Crea una contraseña.')

    await wrapper.get('#register-name').setValue('Test User')
    await wrapper.get('#register-email').setValue('invalido')
    await wrapper.get('#register-password').setValue('123')
    await wrapper.get('#register-confirm-password').setValue('456')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa un correo electrónico válido.')
    expect(wrapper.text()).toContain('La contraseña debe tener al menos 6 caracteres.')
    expect(wrapper.text()).toContain('Las contraseñas no coinciden.')

    await wrapper.get('#register-email').setValue('alex.vazquez@espam.edu.ec')
    await wrapper.get('#register-password').setValue('password123')
    await wrapper.get('#register-confirm-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(wrapper.text()).toContain('Ya existe una cuenta registrada')

    await wrapper.get('#register-email').setValue(`reg-${Date.now()}@espam.edu.ec`)
    await wrapper.get('form').trigger('submit')
    await vi.runAllTimersAsync()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/profile')
  })
})
