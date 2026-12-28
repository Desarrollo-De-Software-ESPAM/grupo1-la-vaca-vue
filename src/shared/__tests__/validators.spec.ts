import { describe, expect, it } from 'vitest'
import { validatePasswordStrength } from '../validators'

describe('validatePasswordStrength', () => {
  it('requires a non-empty password without only whitespace', () => {
    expect(validatePasswordStrength('')).toBe('Crea una contraseña.')
    expect(validatePasswordStrength('        ')).toBe('La contraseña no puede contener solo espacios.')
  })

  it('requires minimum length of 8 characters', () => {
    expect(validatePasswordStrength('Ab1!')).toBe('La contraseña debe tener al menos 8 caracteres.')
  })

  it('requires uppercase, lowercase, number, and special character', () => {
    expect(validatePasswordStrength('abcdef1!')).toBe(
      'La contraseña debe incluir al menos una letra mayúscula.',
    )
    expect(validatePasswordStrength('ABCDEF1!')).toBe(
      'La contraseña debe incluir al menos una letra minúscula.',
    )
    expect(validatePasswordStrength('Abcdefg!')).toBe(
      'La contraseña debe incluir al menos un número.',
    )
    expect(validatePasswordStrength('Abcdefg1')).toBe(
      'La contraseña debe incluir al menos un carácter especial.',
    )
  })

  it('accepts strong passwords', () => {
    expect(validatePasswordStrength('Vaca2026!')).toBe('')
    expect(validatePasswordStrength('Secure#123')).toBe('')
  })
})
