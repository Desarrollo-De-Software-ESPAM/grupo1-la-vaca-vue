import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { LoginForm, Navbar, PoolCard, PoolList } from '../index'

const globalStubs = { RouterLink: RouterLinkStub }

describe('Navbar', () => {
  it('renders brand, links, and button actions with emits', async () => {
    const wrapper = mount(Navbar, {
      props: {
        brand: 'La Vaca',
        links: [{ label: 'Vacas', to: '/pools' }],
        secondaryActionLabel: 'Ingresar',
        actionLabel: 'Crear Vaca',
      },
      global: { stubs: globalStubs },
    })
    expect(wrapper.text()).toContain('La Vaca')
    expect(wrapper.text()).toContain('Vacas')

    const buttons = wrapper.findAll('button')
    await buttons[0]?.trigger('click')
    await buttons[1]?.trigger('click')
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
    expect(wrapper.text()).toContain('La contraseña debe tener al menos 6 caracteres.')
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
