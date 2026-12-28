import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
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
    ],
  })
}

describe('LandingPage integration', () => {
  it('renders mockup navbar links, hero, floating cards, 3 steps, campus uses, and FAQ', async () => {
    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(LandingPage, { global: { plugins: [router] } })

    expect(wrapper.find('a[href="#como-funciona"]').exists()).toBe(true)
    expect(wrapper.find('a[href="#para-la-u"]').exists()).toBe(true)
    expect(wrapper.find('a[href="#preguntas"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Proyectos')
    expect(wrapper.text()).toContain('Ingresar')
    expect(wrapper.text()).toContain('Crear Vaca')

    expect(wrapper.text()).toContain('Diseñado para universitarios')
    expect(wrapper.text()).toContain('Hacer la vaca nunca fue tan fácil.')
    expect(wrapper.text()).toContain('Pizza de viernes de estudio')
    expect(wrapper.text()).toContain('¡Casi listo!')
    expect(wrapper.text()).toContain('Fondo para el paseo de la U')
    expect(wrapper.text()).toContain('+$10')
    expect(wrapper.text()).toContain('Mateo')

    expect(wrapper.text()).toContain('1. Crea tu vaca')
    expect(wrapper.text()).toContain('2. Invita a tu grupo')
    expect(wrapper.text()).toContain('3. Divide y celebra')

    expect(wrapper.find('#para-la-u').exists()).toBe(true)
    expect(wrapper.find('#preguntas').exists()).toBe(true)
    expect(wrapper.findAll('details').length).toBe(3)
  })
})
