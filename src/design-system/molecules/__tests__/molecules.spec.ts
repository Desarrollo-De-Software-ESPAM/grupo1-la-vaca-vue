import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { FormField, MemberChip, VacaProgress } from '../index'

describe('FormField', () => {
  it('renders label, input, hint and forwards update:modelValue', async () => {
    const wrapper = mount(FormField, {
      props: {
        id: 'pool-name',
        label: 'Nombre',
        modelValue: '',
        placeholder: 'Ej: Pizza',
        hint: 'Usa un nombre corto',
        required: true,
      },
    })
    expect(wrapper.get('label').text()).toContain('Nombre')
    expect(wrapper.get('p').text()).toBe('Usa un nombre corto')

    await wrapper.get('input').setValue('Pizza')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Pizza']])
  })

  it('shows error alert instead of hint when error is present', () => {
    const wrapper = mount(FormField, {
      props: {
        id: 'email',
        label: 'Correo',
        modelValue: 'bad',
        hint: 'Ayuda',
        error: 'Correo inválido',
      },
    })
    const alert = wrapper.get('[role="alert"]')
    expect(alert.text()).toBe('Correo inválido')
    expect(wrapper.find('.form-field__hint').exists()).toBe(false)
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
  })
})

describe('VacaProgress', () => {
  it('displays collected, goal, percentage, and handles zero goal', () => {
    const wrapper = mount(VacaProgress, {
      props: { collected: 45, goal: 50 },
    })
    expect(wrapper.text()).toContain('$45')
    expect(wrapper.text()).toContain('de $50 · 90%')
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('90')

    const zeroGoal = mount(VacaProgress, {
      props: { collected: 10, goal: 0, currency: '€' },
    })
    expect(zeroGoal.text()).toContain('€10')
    expect(zeroGoal.text()).toContain('0%')
  })
})

describe('MemberChip', () => {
  it('renders participant name without amount', () => {
    const wrapper = mount(MemberChip, { props: { name: 'Ana' } })
    expect(wrapper.text()).toBe('Ana')
    expect(wrapper.classes()).toContain('base-chip--default')
    expect(wrapper.find('.member-chip__amount').exists()).toBe(false)
  })

  it('renders contribution amount and success variant when amount is provided', () => {
    const wrapper = mount(MemberChip, { props: { name: 'Mateo', amount: 10 } })
    expect(wrapper.classes()).toContain('base-chip--success')
    expect(wrapper.text()).toContain('+$10')
    expect(wrapper.text()).toContain('Mateo')
    expect(wrapper.text()).toContain('aportó')
  })
})
