import type { BackendUserDto } from '@/modules/auth/models/auth.model'
import { updateSessionUser } from '@/modules/auth/services/auth.service'
import { env } from '@/shared/env'
import { httpClient } from '@/shared/http-client'
import type { ChangePasswordDto, UpdateProfileDto, UserProfile } from '../models/profile.model'

export interface UploadAvatarResponse {
  user: BackendUserDto
  photoUrl: string
  photoThumbnailUrl: string
}

/**
 * Resolves a backend-relative media path (e.g. `/uploads/avatars/...`) to an absolute URL.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }
  const backendOrigin = env.apiBaseUrl.replace(/\/api\/?$/, '')
  return `${backendOrigin}${url.startsWith('/') ? url : `/${url}`}`
}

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
  updateSessionUser(dto)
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
  updateSessionUser(dto)
  return mapUserToProfile(dto)
}

/**
 * Updates the authenticated user's password via `PATCH /api/users/me/password`.
 */
export async function changePassword(payload: ChangePasswordDto): Promise<{ message: string }> {
  if (!payload.currentPassword) {
    throw new Error('Ingresa tu contraseña actual.')
  }
  if (payload.newPassword.length < 8) {
    throw new Error('La nueva contraseña debe tener al menos 8 caracteres.')
  }
  if (payload.currentPassword === payload.newPassword) {
    throw new Error('La nueva contraseña debe ser diferente a la actual.')
  }

  return httpClient.patch<{ message: string }>('/users/me/password', {
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
  })
}

/**
 * Uploads a profile avatar via `POST /api/users/me/avatar`.
 * The backend crops the image into both normal (512x512) and thumbnail (128x128) WebP variants.
 */
export async function uploadAvatar(
  file: File,
): Promise<{ profile: UserProfile; photoUrl: string; photoThumbnailUrl: string }> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await httpClient.post<UploadAvatarResponse>('/users/me/avatar', formData)
  updateSessionUser(response.user)
  return {
    profile: mapUserToProfile(response.user),
    photoUrl: response.photoUrl,
    photoThumbnailUrl: response.photoThumbnailUrl,
  }
}
