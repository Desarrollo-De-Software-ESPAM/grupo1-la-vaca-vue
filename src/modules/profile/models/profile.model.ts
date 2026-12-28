import type { User } from '@/modules/auth/models/auth.model'

export interface UserProfile extends User {
  phone?: string
  bio?: string
  activePoolsCount: number
  totalContributed: number
}

export interface UpdateProfileDto {
  name: string
  phone?: string
  bio?: string
}
