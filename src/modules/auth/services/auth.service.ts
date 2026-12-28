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

let inMemorySession: AuthSession | null = null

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
  inMemorySession = session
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
  if (inMemorySession) return inMemorySession
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    inMemorySession = JSON.parse(raw) as AuthSession
    return inMemorySession
  } catch {
    return null
  }
}

export function getCurrentUser(): User | null {
  return getCurrentSession()?.user ?? null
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

export async function logout(): Promise<void> {
  persistSession(null)
}
