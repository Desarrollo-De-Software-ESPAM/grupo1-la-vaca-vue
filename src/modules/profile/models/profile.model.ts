import type { User } from '@/modules/auth/models/auth.model'

export interface UserProfile extends User {
  firstName: string
  lastName: string
  identificationNumber?: string
  phone?: string
  photoUrl?: string | null
  activePoolsCount: number
  totalContributed: number
}

export interface UpdateProfileDto {
  firstName: string
  lastName: string
  identificationNumber?: string | null
  phone?: string | null
  photoUrl?: string | null
}

export interface ChangePasswordDto {
  currentPassword: string
  newPassword: string
}
