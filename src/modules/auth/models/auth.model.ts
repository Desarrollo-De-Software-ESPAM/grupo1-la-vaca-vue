export type UserRole = 'member' | 'organizer' | 'user' | 'admin'

/**
 * Public user shape returned by `la-vaca-server` auth and user endpoints.
 */
export interface BackendUserDto {
  id: string
  firstName: string
  lastName: string
  identificationNumber: string | null
  email: string
  phone: string | null
  photoUrl: string | null
  role: UserRole
  emailVerified: boolean
  isBlocked: boolean
  createdAt: string
  updatedAt: string
}

/**
 * Backend response returned by `POST /api/auth/login` and `POST /api/auth/register`.
 */
export interface AuthApiResponse {
  accessToken: string
  user: BackendUserDto
}

/**
 * Payload returned by `GET /api/auth/me`.
 */
export interface AuthenticatedTokenPayload {
  sub: string
  email?: string
  role?: UserRole
}

export interface User {
  id: string
  name: string
  firstName?: string
  lastName?: string
  identificationNumber?: string | null
  email: string
  phone?: string
  photoUrl?: string | null
  role: UserRole
  emailVerified?: boolean
  isBlocked?: boolean
  createdAt: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  firstName: string
  lastName: string
  identificationNumber: string
  email: string
  password: string
  phone?: string
}

export interface AuthSession {
  user: User
  token: string
}
