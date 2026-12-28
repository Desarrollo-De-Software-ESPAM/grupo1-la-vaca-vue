import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import {
  AppFooter,
  ConfirmDialog,
  LoginForm,
  Navbar,
  PoolCard,
  PoolList,
  ToastContainer,
  UserMenu,
} from '../index'

const globalStubs = { RouterLink: RouterLinkStub }

describe('AppFooter', () => {
  it('renders default brand text and navigation links', () => {
    const wrapper = mount(AppFooter, { global: { stubs: globalStubs } })
    expect(wrapper.text()).toContain('La Vaca · Cuentas claras para tu grupo')
    const links = wrapper.findAllComponents(RouterLinkStub)
    expect(links.map((l) => l.props('to'))).toEqual(['/', '/pools', '/login'])
  })

  it('renders custom brand text and links', () => {
    const wrapper = mount(AppFooter, {
      props: {
        brandText: 'Custom Footer',
        links: [{ label: 'Perfil', to: '/profile' }],
      },
      global: { stubs: globalStubs },
    })
    expect(wrapper.text()).toContain('Custom Footer')
    expect(wrapper.findAllComponents(RouterLinkStub)[0]?.props('to')).toBe('/profile')
  })
})

describe('Navbar', () => {
  it('renders brand logo, links (route and anchor), and button actions with emits', async () => {
    const wrapper = mount(Navbar, {
      props: {
        brand: 'La Vaca',
        links: [
          { label: '¿Cómo funciona?', to: '#como-funciona' },
          { label: 'Proyectos', to: '/pools' },
        ],
        secondaryActionLabel: 'Ingresar',
        actionLabel: 'Crear Vaca',
      },
      global: { stubs: globalStubs },
    })
    expect(wrapper.text()).toContain('La Vaca')
    expect(wrapper.find('img.navbar__brand-logo').exists()).toBe(true)
    expect(wrapper.get('a[href="#como-funciona"]').text()).toBe('¿Cómo funciona?')
    expect(wrapper.text()).toContain('Proyectos')

    const toggle = wrapper.get('button.navbar__toggle')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('#navbar-menu').classes()).toContain('navbar__menu--open')

    await wrapper.get('a[href="#como-funciona"]').trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('#navbar-menu').classes()).not.toContain('navbar__menu--open')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    await wrapper.get('.navbar__backdrop').trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('false')

    const actionButtons = wrapper.findAll('.navbar__actions button')
    await actionButtons[0]?.trigger('click')
    await actionButtons[1]?.trigger('click')
    expect(wrapper.emitted('secondary-action')).toHaveLength(1)
    expect(wrapper.emitted('action')).toHaveLength(1)
  })

  it('renders RouterLink actions when actionTo and secondaryActionTo are provided', () => {
    const wrapper = mount(Navbar, {
      props: {
        actionLabel: 'Crear',
        actionTo: '/pools/new',
        secondaryActionLabel: 'Ingresar',
        secondaryActionTo: '/login',
      },
      global: { stubs: globalStubs },
    })
    const links = wrapper.findAllComponents(RouterLinkStub)
    expect(links.some((l) => l.props('to') === '/login')).toBe(true)
    expect(links.some((l) => l.props('to') === '/pools/new')).toBe(true)
  })
})

describe('PoolCard', () => {
  it('renders pool details, status badge, progress, and emits select', async () => {
    const wrapper = mount(PoolCard, {
      props: {
        id: 'pool-1',
        title: 'Pizza',
        description: 'Viernes de estudio',
        collected: 45,
        goal: 50,
        status: 'active',
        membersCount: 5,
      },
    })
    expect(wrapper.text()).toContain('Pizza')
    expect(wrapper.text()).toContain('Viernes de estudio')
    expect(wrapper.text()).toContain('Activa')
    expect(wrapper.text()).toContain('5 participantes')

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('select')).toEqual([['pool-1']])
  })

  it('renders completed and closed statuses', () => {
    const completed = mount(PoolCard, {
      props: { id: '2', title: 'Regalo', collected: 60, goal: 60, status: 'completed' },
    })
    expect(completed.text()).toContain('Completada')

    const closed = mount(PoolCard, {
      props: { id: '3', title: 'Cerrada', collected: 10, goal: 60, status: 'closed' },
    })
    expect(closed.text()).toContain('Cerrada')
  })
})

describe('PoolList', () => {
  it('renders empty state when pools array is empty', () => {
    const wrapper = mount(PoolList, { props: { pools: [] } })
    expect(wrapper.text()).toContain('No hay vacas disponibles por el momento.')
  })

  it('renders PoolCard items and forwards select event', async () => {
    const wrapper = mount(PoolList, {
      props: {
        pools: [
          { id: 'p1', title: 'Vaca 1', collected: 10, goal: 50 },
          { id: 'p2', title: 'Vaca 2', collected: 20, goal: 50 },
        ],
      },
    })
    expect(wrapper.findAllComponents(PoolCard)).toHaveLength(2)
    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.emitted('select')).toEqual([['p2']])
  })
})

describe('LoginForm', () => {
  it('validates empty, invalid email, and short password before emitting', async () => {
    const wrapper = mount(LoginForm)
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa tu correo electrónico.')
    expect(wrapper.text()).toContain('Ingresa tu contraseña.')
    expect(wrapper.emitted('submit')).toBeUndefined()

    await wrapper.get('#login-email').setValue('invalido')
    await wrapper.get('#login-password').setValue('123')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.text()).toContain('Ingresa un correo electrónico válido.')
    expect(wrapper.text()).toContain('La contraseña debe tener al menos 8 caracteres.')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('emits trimmed payload when valid and renders errorMessage and footer slot', async () => {
    const wrapper = mount(LoginForm, {
      props: { errorMessage: 'Credenciales inválidas', submitLabel: 'Entrar' },
      slots: { footer: '<span>Pie</span>' },
    })
    expect(wrapper.get('[role="alert"]').text()).toBe('Credenciales inválidas')
    expect(wrapper.text()).toContain('Pie')

    await wrapper.get('#login-email').setValue('  alex.vazquez@espam.edu.ec  ')
    await wrapper.get('#login-password').setValue('password123')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.emitted('submit')).toEqual([
      [{ email: 'alex.vazquez@espam.edu.ec', password: 'password123' }],
    ])
  })
})

describe('UserMenu', () => {
  it('renders avatar initial fallback, opens dropdown, closes on Escape/outside, and emits logout', async () => {
    const wrapper = mount(UserMenu, {
      props: { name: 'Alex Vázquez', email: 'alex@espam.edu.ec', profileTo: '/profile' },
      global: { stubs: globalStubs },
      attachTo: document.body,
    })

    const trigger = wrapper.get('button.user-menu__trigger')
    expect(trigger.text()).toBe('A')
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(wrapper.text()).toContain('Alex Vázquez')
    expect(wrapper.text()).toContain('alex@espam.edu.ec')
    expect(wrapper.text()).toContain('Mi perfil')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    await wrapper.get('button.user-menu__item--danger').trigger('click')
    expect(wrapper.emitted('logout')).toHaveLength(1)
    wrapper.unmount()
  })

  it('renders avatar image when photoUrl is provided', () => {
    const wrapper = mount(UserMenu, {
      props: { name: 'Alex', photoUrl: 'https://example.com/avatar.png' },
      global: { stubs: globalStubs },
    })

    const img = wrapper.get('img.user-menu__avatar-img')
    expect(img.attributes('src')).toBe('https://example.com/avatar.png')
  })
})

describe('ToastContainer', () => {
  it('renders toast items with roles and emits dismiss on close click', async () => {
    const wrapper = mount(ToastContainer, {
      props: {
        items: [
          { id: 1, type: 'success', message: 'Vaca creada' },
          { id: 2, type: 'error', message: 'Error al guardar' },
        ],
      },
    })

    expect(wrapper.get('[role="status"]').text()).toContain('Vaca creada')
    expect(wrapper.get('[role="alert"]').text()).toContain('Error al guardar')

    const closeButtons = wrapper.findAll('button.toast__close')
    await closeButtons[0]?.trigger('click')
    expect(wrapper.emitted('dismiss')).toEqual([[1]])

    const toast = wrapper.get('.toast')
    await toast.trigger('mouseenter')
    await toast.trigger('mouseleave')
    expect(wrapper.emitted('pause')).toEqual([[1]])
    expect(wrapper.emitted('resume')).toEqual([[1]])
  })
})

describe('ConfirmDialog', () => {
  it('renders alertdialog when open, handles Escape, backdrop click, cancel, and confirm', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: {
        open: true,
        title: 'Eliminar vaca',
        message: 'Esta acción no se puede deshacer.',
        confirmLabel: 'Eliminar',
        cancelLabel: 'Cancelar',
        destructive: true,
      },
      attachTo: document.body,
    })

    const dialog = document.body.querySelector('[role="alertdialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('Eliminar vaca')
    expect(dialog?.textContent).toContain('Esta acción no se puede deshacer.')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('cancel')).toHaveLength(1)

    const backdrop = document.body.querySelector('.confirm-dialog__backdrop') as HTMLElement
    backdrop.click()
    expect(wrapper.emitted('cancel')).toHaveLength(2)

    const buttons = Array.from(dialog?.querySelectorAll('button') ?? [])
    buttons[0]?.click()
    expect(wrapper.emitted('cancel')).toHaveLength(3)

    buttons[1]?.click()
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(buttons[1]?.classList.contains('base-button--danger')).toBe(true)

    wrapper.unmount()
  })

  it('blocks closing via Escape or backdrop when loading', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: {
        open: true,
        title: 'Eliminando',
        message: 'Espera un momento.',
        loading: true,
      },
      attachTo: document.body,
    })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    const backdrop = document.body.querySelector('.confirm-dialog__backdrop') as HTMLElement
    backdrop.click()
    expect(wrapper.emitted('cancel')).toBeUndefined()

    wrapper.unmount()
  })
})
