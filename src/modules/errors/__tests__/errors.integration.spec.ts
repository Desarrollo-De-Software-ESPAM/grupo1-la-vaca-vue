import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import ErrorFallbackPage from '../pages/ErrorFallbackPage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'

describe('Error pages & boundary', () => {
  it('NotFoundPage renders 404 copy and navigates home or to pools', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
        { path: '/pools', name: 'pools', component: { template: '<div>Pools</div>' } },
        { path: '/login', name: 'login', component: { template: '<div>Login</div>' } },
        { path: '/pools/new', name: 'new', component: { template: '<div>New</div>' } },
      ],
    })
    await router.push('/')
    await router.isReady()

    const wrapper = mount(NotFoundPage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('Error 404')
    expect(wrapper.text()).toContain('Página no encontrada')

    const poolsBtn = wrapper.findAll('button').find((b) => b.text().includes('Ver mis vacas'))
    await poolsBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/pools')

    const homeBtn = wrapper.findAll('button').find((b) => b.text().includes('Volver al inicio'))
    await homeBtn?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/')
  })

  it('ErrorFallbackPage renders message and emits retry and home', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', name: 'home', component: { template: '<div>Home</div>' } }],
    })
    await router.push('/')
    await router.isReady()

    const wrapper = mount(ErrorFallbackPage, {
      props: { message: 'Fallo controlado' },
      global: { plugins: [router] },
    })
    expect(wrapper.get('[role="alert"]').text()).toContain('Fallo controlado')

    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Reintentar'))
      ?.trigger('click')
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Volver al inicio'))
      ?.trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
    expect(wrapper.emitted('home')).toHaveLength(1)
  })

  it('App captures child runtime errors and recovers on retry or home', async () => {
    let shouldThrow = true
    const BrokenPage = defineComponent({
      setup() {
        if (shouldThrow) {
          throw new Error('Error de renderizado')
        }
        return () => null
      },
      template: '<div>Recovered</div>',
    })

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
        { path: '/broken', name: 'broken', component: BrokenPage },
      ],
    })
    await router.push('/broken')
    await router.isReady()

    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Algo salió mal')
    expect(wrapper.text()).toContain('Error de renderizado')

    shouldThrow = false
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Reintentar'))
      ?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).not.toContain('Algo salió mal')

    shouldThrow = true
    await router.push('/')
    await flushPromises()
    await router.push('/broken')
    await flushPromises()
    expect(wrapper.text()).toContain('Algo salió mal')

    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Volver al inicio'))
      ?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/')
  })
})
