import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { BaseBadge, BaseButton, BaseChip, BaseInput, BaseLabel, ProgressBar } from '../index'

describe('BaseButton', () => {
  it('renders default variant, size, type, and slot content', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Crear Vaca' } })
    const btn = wrapper.get('button')
    expect(btn.text()).toBe('Crear Vaca')
    expect(btn.attributes('type')).toBe('button')
    expect(btn.classes()).toContain('base-button--primary')
    expect(btn.classes()).toContain('base-button--md')
    expect(btn.attributes('disabled')).toBeUndefined()
  })

  it('applies variant, size, block, and disabled props', () => {
    const wrapper = mount(BaseButton, {
      props: { variant: 'outline', size: 'lg', type: 'submit', block: true, disabled: true },
      slots: { default: 'Enviar' },
    })
    const btn = wrapper.get('button')
    expect(btn.attributes('type')).toBe('submit')
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.classes()).toContain('base-button--outline')
    expect(btn.classes()).toContain('base-button--lg')
    expect(btn.classes()).toContain('base-button--block')
  })

  it('shows spinner and disables button when loading', () => {
    const wrapper = mount(BaseButton, {
      props: { loading: true },
      slots: { default: 'Guardando' },
    })
    const btn = wrapper.get('button')
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.base-button__spinner').exists()).toBe(true)
    expect(btn.classes()).toContain('base-button--loading')
  })

  it('supports danger variant for destructive actions', () => {
    const wrapper = mount(BaseButton, {
      props: { variant: 'danger', size: 'sm' },
      slots: { default: 'Eliminar' },
    })
    const btn = wrapper.get('button')
    expect(btn.classes()).toContain('base-button--danger')
    expect(btn.classes()).toContain('base-button--sm')
  })
})

describe('BaseInput', () => {
  it('renders value and emits update:modelValue on input', async () => {
    const wrapper = mount(BaseInput, {
      props: {
        id: 'email',
        type: 'email',
        modelValue: 'a@b.com',
        placeholder: 'correo',
        autocomplete: 'email',
        required: true,
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes('id')).toBe('email')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('placeholder')).toBe('correo')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('required')).toBeDefined()
    expect((input.element as HTMLInputElement).value).toBe('a@b.com')

    await input.setValue('nuevo@espam.edu.ec')
    expect(wrapper.emitted('update:modelValue')).toEqual([['nuevo@espam.edu.ec']])
  })

  it('marks input as invalid and disabled when props are set', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', invalid: true, disabled: true },
    })
    const input = wrapper.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.classes()).toContain('base-input--invalid')
  })

  it('toggles password visibility and forwards min attribute for date inputs', async () => {
    const pwWrapper = mount(BaseInput, {
      props: { modelValue: 'Secret123!', type: 'password', id: 'pw' },
    })
    const pwInput = pwWrapper.get('input')
    expect(pwInput.attributes('type')).toBe('password')

    const toggleBtn = pwWrapper.get('button.base-input__toggle')
    expect(toggleBtn.attributes('aria-label')).toBe('Mostrar contraseña')
    await toggleBtn.trigger('click')
    expect(pwWrapper.get('input').attributes('type')).toBe('text')
    expect(toggleBtn.attributes('aria-label')).toBe('Ocultar contraseña')

    await pwWrapper.get('input').setValue('NewSecret1!')
    expect(pwWrapper.emitted('update:modelValue')).toEqual([['NewSecret1!']])

    const dateWrapper = mount(BaseInput, {
      props: { modelValue: '', type: 'date', min: '2026-12-29' },
    })
    expect(dateWrapper.get('input').attributes('min')).toBe('2026-12-29')
  })
})

describe('BaseLabel', () => {
  it('renders label text and for attribute without required asterisk by default', () => {
    const wrapper = mount(BaseLabel, {
      props: { forId: 'name' },
      slots: { default: 'Nombre' },
    })
    expect(wrapper.get('label').attributes('for')).toBe('name')
    expect(wrapper.text()).toBe('Nombre')
    expect(wrapper.find('.base-label__required').exists()).toBe(false)
  })

  it('renders required indicator when required is true', () => {
    const wrapper = mount(BaseLabel, {
      props: { forId: 'name', required: true },
      slots: { default: 'Nombre' },
    })
    expect(wrapper.find('.base-label__required').text()).toBe('*')
  })
})

describe('BaseBadge', () => {
  it('defaults to info variant and supports other variants', () => {
    const infoWrapper = mount(BaseBadge, { slots: { default: 'Info' } })
    expect(infoWrapper.classes()).toContain('base-badge--info')
    expect(infoWrapper.text()).toBe('Info')

    const successWrapper = mount(BaseBadge, {
      props: { variant: 'success' },
      slots: { default: 'Ok' },
    })
    expect(successWrapper.classes()).toContain('base-badge--success')
  })
})

describe('ProgressBar', () => {
  it('computes clamped percentage and sets ARIA attributes', () => {
    const normal = mount(ProgressBar, { props: { value: 45, max: 50, ariaLabel: 'Meta' } })
    expect(normal.attributes('role')).toBe('progressbar')
    expect(normal.attributes('aria-label')).toBe('Meta')
    expect(normal.attributes('aria-valuenow')).toBe('90')
    expect(normal.get('.progress-bar__fill').attributes('style')).toContain('width: 90%')

    const zeroMax = mount(ProgressBar, { props: { value: 10, max: 0 } })
    expect(zeroMax.attributes('aria-valuenow')).toBe('0')

    const over = mount(ProgressBar, { props: { value: 150, max: 100 } })
    expect(over.attributes('aria-valuenow')).toBe('100')

    const negative = mount(ProgressBar, { props: { value: -20, max: 100 } })
    expect(negative.attributes('aria-valuenow')).toBe('0')
  })
})

describe('BaseChip', () => {
  it('renders default and success variants with slot content', () => {
    const defaultChip = mount(BaseChip, { slots: { default: 'Chip' } })
    expect(defaultChip.classes()).toContain('base-chip--default')
    expect(defaultChip.text()).toBe('Chip')

    const accentChip = mount(BaseChip, {
      props: { variant: 'accent' },
      slots: { default: 'Destacado' },
    })
    expect(accentChip.classes()).toContain('base-chip--accent')
  })
})
