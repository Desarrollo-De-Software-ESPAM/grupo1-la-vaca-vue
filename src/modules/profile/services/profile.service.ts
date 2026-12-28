import type { BackendUserDto } from '@/modules/auth/models/auth.model'
import { httpClient } from '@/shared/http-client'
import type { UpdateProfileDto, UserProfile } from '../models/profile.model'

function mapUserToProfile(dto: BackendUserDto): UserProfile {
  const fullName = `${dto.firstName} ${dto.lastName}`.trim()

  return {
    id: dto.id,
    name: fullName || dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    identificationNumber: dto.identificationNumber ?? undefined,
    email: dto.email,
    phone: dto.phone ?? undefined,
    photoUrl: dto.photoUrl,
    role: dto.role,
    emailVerified: dto.emailVerified,
    isBlocked: dto.isBlocked,
    createdAt: dto.createdAt,
    activePoolsCount: 0,
    totalContributed: 0,
  }
}

/**
 * Fetches the authenticated user's profile from `GET /api/users/me`.
 */
export async function getProfile(): Promise<UserProfile> {
  const dto = await httpClient.get<BackendUserDto>('/users/me')
  return mapUserToProfile(dto)
}

/**
 * Updates the authenticated user's profile via `PATCH /api/users/:id`.
 * Only sends fields allowed by the backend strict schema.
 */
export async function updateProfile(userId: string, payload: UpdateProfileDto): Promise<UserProfile> {
  const firstName = payload.firstName.trim()
  const lastName = payload.lastName.trim()

  if (!firstName) {
    throw new Error('Los nombres no pueden estar vacíos.')
  }
  if (!lastName) {
    throw new Error('Los apellidos no pueden estar vacíos.')
  }

  const identificationNumber =
    payload.identificationNumber === undefined
      ? undefined
      : payload.identificationNumber?.trim() || null
  const phone = payload.phone === undefined ? undefined : payload.phone?.trim() || null
  const photoUrl = payload.photoUrl === undefined ? undefined : payload.photoUrl?.trim() || null

  const body: UpdateProfileDto = {
    firstName,
    lastName,
    ...(identificationNumber !== undefined ? { identificationNumber } : {}),
    ...(phone !== undefined ? { phone } : {}),
    ...(photoUrl !== undefined ? { photoUrl } : {}),
  }

  const dto = await httpClient.patch<BackendUserDto>(`/users/${userId}`, body)
  return mapUserToProfile(dto)
}
