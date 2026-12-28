import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { authRoutes } from '../auth.routes'
import type { AuthApiResponse } from '../models/auth.model'
import { logout } from '../services/auth.service'
import LoginPage from '../pages/LoginPage.vue'
import RegisterPage from '../pages/RegisterPage.vue'
import ForgotPasswordPage from '../pages/ForgotPasswordPage.vue'
import ResetPasswordPage from '../pages/ResetPasswordPage.vue'
import ConfirmEmailPage from '../pages/ConfirmEmailPage.vue'

const mockAuthResponse: AuthApiResponse = {
  accessToken: 'jwt-integration-token',
  user: {
    id: '550e8400-e29b-41d4-a716-446655440000',
    firstName: 'Alex',
    lastName: 'Vázquez',
    identificationNumber: '1312345678',
    email: 'alex.vazquez@espam.edu.ec',
    phone: '+593 99 000 0000',
    photoUrl: null,
    role: 'organizer',
    emailVerified: true,
    isBlocked: false,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-01-15T10:00:00.000Z',
  },
}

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

  it('LoginPage shows backend error on invalid credentials and redirects on success', async () => {
    const router = makeRouter()
    await router.push('/login')
    await router.isReady()

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Credenciales inválidas' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockAuthResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const wrapper = mount(LoginPage, { global: { plugins: [router] } })
    await wrapper.get('#login-email').setValue('bad@espam.edu.ec')
    await wrapper.get('#login-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Credenciales inválidas')

    await wrapper.get('#login-email').setValue('alex.vazquez@espam.edu.ec')
    await wrapper.get('#login-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/profile')
  })

  it('RegisterPage validates strict backend fields, shows error, and registers new user', async () => {
    const router = makeRouter()
    await router.push('/register')
    await router.isReady()

    const wrapper = mount(RegisterPage, { global: { plugins: [router] } })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa tus nombres.')
    expect(wrapper.text()).toContain('Ingresa tus apellidos.')
    expect(wrapper.text()).toContain('Ingresa tu número de identificación.')
    expect(wrapper.text()).toContain('Ingresa tu correo electrónico.')
    expect(wrapper.text()).toContain('Crea una contraseña.')

    await wrapper.get('#register-first-name').setValue('Test')
    await wrapper.get('#register-last-name').setValue('User')
    await wrapper.get('#register-identification').setValue('123')
    await wrapper.get('#register-email').setValue('invalido')
    await wrapper.get('#register-phone').setValue('123')
    await wrapper.get('#register-password').setValue('12345')
    await wrapper.get('#register-confirm-password').setValue('99999')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('La identificación debe tener entre 5 y 30 caracteres.')
    expect(wrapper.text()).toContain('Ingresa un correo electrónico válido.')
    expect(wrapper.text()).toContain('El teléfono debe tener entre 7 y 20 caracteres.')
    expect(wrapper.text()).toContain('La contraseña debe tener al menos 8 caracteres.')
    expect(wrapper.text()).toContain('Las contraseñas no coinciden.')

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Ya existe una cuenta registrada' }), {
          status: 409,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            message: 'Cuenta creada correctamente. Te enviamos un correo para confirmar tu cuenta.',
            user: { ...mockAuthResponse.user, emailVerified: false },
          }),
          {
            status: 201,
            headers: { 'content-type': 'application/json' },
          },
        ),
      )

    await wrapper.get('#register-identification').setValue('1312345678')
    await wrapper.get('#register-email').setValue('alex.vazquez@espam.edu.ec')
    await wrapper.get('#register-phone').setValue('+593990000000')
    await wrapper.get('#register-password').setValue('password123')
    await wrapper.get('#register-confirm-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('La contraseña debe incluir al menos una letra mayúscula.')

    await wrapper.get('#register-password').setValue('Password123!')
    await wrapper.get('#register-confirm-password').setValue('Password123!')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Ya existe una cuenta registrada')

    await wrapper.get('#register-email').setValue('nuevo@espam.edu.ec')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/login')
    expect(localStorage.getItem('la-vaca-session')).toBeNull()
  })

  it('ForgotPasswordPage validates email and shows generic confirmation', async () => {
    const router = makeRouter()
    await router.push('/forgot-password')
    await router.isReady()

    const wrapper = mount(ForgotPasswordPage, { global: { plugins: [router] } })
    await wrapper.get('#forgot-email').setValue('invalido')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('correo electrónico válido')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'OK' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await wrapper.get('#forgot-email').setValue('ana@correo.com')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Si el correo existe')
  })

  it('ResetPasswordPage validates token/passwords and redirects to login on success', async () => {
    const router = makeRouter()
    await router.push('/reset-password')
    await router.isReady()

    const noTokenWrapper = mount(ResetPasswordPage, { global: { plugins: [router] } })
    await noTokenWrapper.get('form').trigger('submit')
    expect(noTokenWrapper.text()).toContain('no contiene un token válido')

    await router.push(`/reset-password?token=${'a'.repeat(32)}`)
    const wrapper = mount(ResetPasswordPage, { global: { plugins: [router] } })

    await wrapper.get('#reset-password').setValue('short')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('al menos 8 caracteres')

    await wrapper.get('#reset-password').setValue('NewStrongPass123')
    await wrapper.get('#reset-password-confirm').setValue('DifferentPass123')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('no coinciden')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Password updated successfully' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await wrapper.get('#reset-password-confirm').setValue('NewStrongPass123')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('ConfirmEmailPage handles missing token, success, and invalid token', async () => {
    const router = makeRouter()
    await router.push('/confirm-email')
    await router.isReady()

    const missingWrapper = mount(ConfirmEmailPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(missingWrapper.text()).toContain('no contiene un token válido')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Email verified successfully' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await router.push(`/confirm-email?token=${'c'.repeat(32)}`)
    const successWrapper = mount(ConfirmEmailPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(successWrapper.text()).toContain('fue confirmado correctamente')

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Token expirado' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const errWrapper = mount(ConfirmEmailPage, { global: { plugins: [router] } })
    await flushPromises()
    expect(errWrapper.text()).toContain('Token expirado')
  })
})
