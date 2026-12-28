import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import router from '../index'
import App from '@/App.vue'

describe('App router integration', () => {
  it('registers all domain routes and redirects / to /pools', async () => {
    await router.push('/')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/pools')

    const routePaths = router.getRoutes().map((r) => r.path)
    expect(routePaths).toContain('/pools')
    expect(routePaths).toContain('/pools/new')
    expect(routePaths).toContain('/pools/:id')
    expect(routePaths).toContain('/pools/:id/contribute')
    expect(routePaths).toContain('/login')
    expect(routePaths).toContain('/register')
    expect(routePaths).toContain('/profile')

    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Mis vacas')
  })
})
