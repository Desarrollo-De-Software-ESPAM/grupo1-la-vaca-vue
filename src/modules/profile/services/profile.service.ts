import { getCurrentUser } from '@/modules/auth/services/auth.service'
import type { UpdateProfileDto, UserProfile } from '../models/profile.model'

let mockProfile: UserProfile = {
  id: 'usr-1',
  name: 'Alex Vázquez',
  email: 'alex.vazquez@espam.edu.ec',
  role: 'organizer',
  createdAt: '2026-01-15T10:00:00.000Z',
  phone: '+593 99 000 0000',
  bio: 'Estudiante de Desarrollo de Software en ESPAM y organizador de vacas grupales.',
  activePoolsCount: 2,
  totalContributed: 145,
}

export async function getProfile(): Promise<UserProfile> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  const sessionUser = getCurrentUser()

  if (sessionUser) {
    mockProfile = {
      ...mockProfile,
      ...sessionUser,
    }
  }

  return { ...mockProfile }
}

export async function updateProfile(payload: UpdateProfileDto): Promise<UserProfile> {
  await new Promise((resolve) => setTimeout(resolve, 250))

  if (!payload.name.trim()) {
    throw new Error('El nombre no puede estar vacío.')
  }

  mockProfile = {
    ...mockProfile,
    name: payload.name.trim(),
    phone: payload.phone?.trim() ?? '',
    bio: payload.bio?.trim() ?? '',
  }

  return { ...mockProfile }
}
