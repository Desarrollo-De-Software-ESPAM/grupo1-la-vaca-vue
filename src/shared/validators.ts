const UPPERCASE_REGEX = /[A-Z]/
const LOWERCASE_REGEX = /[a-z]/
const NUMBER_REGEX = /\d/
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9\s]/

export const MIN_PASSWORD_LENGTH = 8

/**
 * Validates that a password meets the application strength rules.
 * Returns a Spanish user-facing error message, or an empty string if valid.
 */
export function validatePasswordStrength(password: string): string {
  if (!password) {
    return 'Crea una contraseña.'
  }
  if (!password.trim()) {
    return 'La contraseña no puede contener solo espacios.'
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return 'La contraseña debe incluir al menos una letra mayúscula.'
  }
  if (!LOWERCASE_REGEX.test(password)) {
    return 'La contraseña debe incluir al menos una letra minúscula.'
  }
  if (!NUMBER_REGEX.test(password)) {
    return 'La contraseña debe incluir al menos un número.'
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'La contraseña debe incluir al menos un carácter especial.'
  }

  return ''
}
