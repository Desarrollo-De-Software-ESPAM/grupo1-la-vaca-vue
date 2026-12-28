import { describe, expect, it } from 'vitest'
import { resolveEnv } from '../env'

describe('resolveEnv', () => {
  it('uses defaults when environment variables are missing', () => {
    expect(resolveEnv({})).toEqual({
      apiBaseUrl: 'http://localhost:3000/api',
      appName: 'La Vaca',
      enableMocks: false,
    })
  })

  it('normalizes trailing slashes and trims configured values', () => {
    expect(
      resolveEnv({
        VITE_API_BASE_URL: '  https://api.lavaca.test/v1///  ',
        VITE_APP_NAME: '  La Vaca Prod  ',
        VITE_ENABLE_MOCKS: 'true',
      }),
    ).toEqual({
      apiBaseUrl: 'https://api.lavaca.test/v1',
      appName: 'La Vaca Prod',
      enableMocks: true,
    })
  })

  it('falls back to default base url when value is whitespace only', () => {
    expect(
      resolveEnv({
        VITE_API_BASE_URL: '   ',
        VITE_ENABLE_MOCKS: 'false',
      }),
    ).toEqual({
      apiBaseUrl: 'http://localhost:3000/api',
      appName: 'La Vaca',
      enableMocks: false,
    })
  })
})
