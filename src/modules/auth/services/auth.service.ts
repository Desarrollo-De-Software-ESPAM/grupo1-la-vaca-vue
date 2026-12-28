import { computed, shallowRef } from 'vue'
import { httpClient, setAccessTokenGetter } from '@/shared/http-client'
import type {
  AuthApiResponse,
  AuthenticatedTokenPayload,
  AuthSession,
  BackendUserDto,
  LoginDto,
  RegisterDto,
  User,
} from '../models/auth.model'

const SESSION_STORAGE_KEY = 'la-vaca-session'

function readStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

const sessionState = shallowRef<AuthSession | null>(readStoredSession())

/** Reactive readonly auth session updated immediately on login, register, and logout. */
export const currentSession = computed(() => sessionState.value)

/** Reactive readonly authenticated user, or `null` when signed out. */
export const currentUser = computed(() => sessionState.value?.user ?? null)

/** Reactive authentication flag. */
export const isAuthenticated = computed(() => sessionState.value !== null)

function mapBackendUser(dto: BackendUserDto): User {
  const fullName = `${dto.firstName} ${dto.lastName}`.trim()

  return {
    id: dto.id,
    name: fullName || dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    identificationNumber: dto.identificationNumber,
    email: dto.email,
    phone: dto.phone ?? undefined,
    photoUrl: dto.photoUrl,
    role: dto.role,
    emailVerified: dto.emailVerified,
    isBlocked: dto.isBlocked,
    createdAt: dto.createdAt,
  }
}

function mapAuthResponse(response: AuthApiResponse): AuthSession {
  return {
    token: response.accessToken,
    user: mapBackendUser(response.user),
  }
}

function persistSession(session: AuthSession | null): void {
  sessionState.value = session
  try {
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    // Fallback to in-memory session when localStorage is unavailable
  }
}

export function getCurrentSession(): AuthSession | null {
  if (sessionState.value) return sessionState.value
  const stored = readStoredSession()
  if (stored) {
    sessionState.value = stored
  }
  return sessionState.value
}

export function getCurrentUser(): User | null {
  return getCurrentSession()?.user ?? null
}

/**
 * Updates the cached authenticated user inside the active session and `localStorage`
 * so reactive UI consumers (such as the navbar avatar) reflect profile changes immediately.
 */
export function updateSessionUser(dto: BackendUserDto): void {
  const session = getCurrentSession()
  if (!session) return
  persistSession({
    ...session,
    user: mapBackendUser(dto),
  })
}

setAccessTokenGetter(() => getCurrentSession()?.token ?? null)

/**
 * Authenticates a user against `POST /api/auth/login` and stores the JWT session.
 */
export async function login(payload: LoginDto): Promise<AuthSession> {
  const response = await httpClient.post<AuthApiResponse>(
    '/auth/login',
    {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
    { skipAuth: true },
  )

  const session = mapAuthResponse(response)
  persistSession(session)
  return session
}

/**
 * Registers a new local account against `POST /api/auth/register`.
 * Only sends strictly allowed properties expected by the backend schema.
 */
export async function register(payload: RegisterDto): Promise<AuthSession> {
  const phone = payload.phone?.trim()
  const requestBody: RegisterDto = {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    identificationNumber: payload.identificationNumber.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    ...(phone ? { phone } : {}),
  }

  const response = await httpClient.post<AuthApiResponse>('/auth/register', requestBody, {
    skipAuth: true,
  })

  const session = mapAuthResponse(response)
  persistSession(session)
  return session
}

/**
 * Verifies the active JWT token against `GET /api/auth/me`.
 */
export async function fetchAuthenticatedUser(): Promise<AuthenticatedTokenPayload> {
  return httpClient.get<AuthenticatedTokenPayload>('/auth/me')
}

/**
 * Verifies a user's email address via `POST /api/auth/verify-email`.
 */
export async function verifyEmail(token: string): Promise<{ message: string }> {
  return httpClient.post<{ message: string }>(
    '/auth/verify-email',
    { token: token.trim() },
    { skipAuth: true },
  )
}

/**
 * Requests a fresh confirmation email via `POST /api/auth/resend-verification`.
 */
export async function resendVerification(email: string): Promise<{ message: string }> {
  return httpClient.post<{ message: string }>(
    '/auth/resend-verification',
    { email: email.trim().toLowerCase() },
    { skipAuth: true },
  )
}

/**
 * Requests a password reset link via `POST /api/auth/forgot-password`.
 */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return httpClient.post<{ message: string }>(
    '/auth/forgot-password',
    { email: email.trim().toLowerCase() },
    { skipAuth: true },
  )
}

/**
 * Confirms a password reset via `POST /api/auth/reset-password`.
 */
export async function confirmPasswordReset(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  return httpClient.post<{ message: string }>(
    '/auth/reset-password',
    { token: token.trim(), newPassword },
    { skipAuth: true },
  )
}

export async function logout(): Promise<void> {
  persistSession(null)
}
