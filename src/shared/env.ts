const DEFAULT_API_BASE_URL = 'http://localhost:3000/api'
const DEFAULT_APP_NAME = 'La Vaca'

function normalizeBaseUrl(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim()
  const baseUrl = trimmed && trimmed.length > 0 ? trimmed : DEFAULT_API_BASE_URL
  return baseUrl.replace(/\/+$/, '')
}

/**
 * Resolves runtime environment configuration exposed by Vite.
 */
export function resolveEnv(source: ImportMetaEnv = import.meta.env) {
  return {
    apiBaseUrl: normalizeBaseUrl(source.VITE_API_BASE_URL),
    appName: source.VITE_APP_NAME?.trim() || DEFAULT_APP_NAME,
    enableMocks: source.VITE_ENABLE_MOCKS === 'true',
  } as const
}

/**
 * Validated runtime environment configuration for the application.
 */
export const env = resolveEnv()
