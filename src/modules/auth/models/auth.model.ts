export interface User {
  id: string
  name: string
  email: string
  role: 'member' | 'organizer'
  createdAt: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  name: string
  email: string
  password: string
}

export interface AuthSession {
  user: User
  token: string
}
