import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AuthLayout, DashboardLayout } from '../index'

describe('AuthLayout', () => {
  it('renders title, subtitle, and all named slots', () => {
    const wrapper = mount(AuthLayout, {
      props: { title: 'Iniciar sesión', subtitle: 'Accede a tus vacas' },
      slots: {
        header: '<span>Header</span>',
        default: '<p>Body</p>',
        footer: '<span>Footer</span>',
      },
    })
    expect(wrapper.get('h1').text()).toBe('Iniciar sesión')
    expect(wrapper.text()).toContain('Accede a tus vacas')
    expect(wrapper.text()).toContain('Header')
    expect(wrapper.text()).toContain('Body')
    expect(wrapper.text()).toContain('Footer')
  })

  it('omits optional header and footer when slots are absent', () => {
    const wrapper = mount(AuthLayout, { slots: { default: '<p>Solo cuerpo</p>' } })
    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(wrapper.text()).toBe('Solo cuerpo')
  })
})

describe('DashboardLayout', () => {
  it('renders title, subtitle, and all named slots', () => {
    const wrapper = mount(DashboardLayout, {
      props: { title: 'Perfil', subtitle: 'Tu cuenta' },
      slots: {
        navbar: '<nav>Nav</nav>',
        actions: '<button>Acción</button>',
        default: '<p>Contenido</p>',
        footer: '<small>Pie</small>',
      },
    })
    expect(wrapper.get('h1').text()).toBe('Perfil')
    expect(wrapper.text()).toContain('Tu cuenta')
    expect(wrapper.text()).toContain('Nav')
    expect(wrapper.text()).toContain('Acción')
    expect(wrapper.text()).toContain('Contenido')
    expect(wrapper.text()).toContain('Pie')
  })

  it('omits optional sections when props and slots are absent', () => {
    const wrapper = mount(DashboardLayout, { slots: { default: '<p>Main</p>' } })
    expect(wrapper.find('.dashboard-layout__navbar').exists()).toBe(false)
    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(wrapper.text()).toBe('Main')
  })
})
