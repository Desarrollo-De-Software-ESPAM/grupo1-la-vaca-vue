import type { AuthSession, LoginDto, RegisterDto, User } from '../models/auth.model'

const SESSION_STORAGE_KEY = 'la-vaca-session'

const mockUsers: Array<User & { password: string }> = [
  {
    id: 'usr-1',
    name: 'Alex Vázquez',
    email: 'alex.vazquez@espam.edu.ec',
    password: 'password123',
    role: 'organizer',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'usr-2',
    name: 'Geovanny Ríos',
    email: 'geovanny.rios@espam.edu.ec',
    password: 'password123',
    role: 'member',
    createdAt: '2026-01-16T12:00:00.000Z',
  },
]

let inMemorySession: AuthSession | null = null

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

function toPublicUser(record: User & { password?: string }): User {
  const { password: _password, ...publicUser } = record
  void _password
  return publicUser
}

export async function login(payload: LoginDto): Promise<AuthSession> {
  await new Promise((resolve) => setTimeout(resolve, 250))

  const normalizedEmail = payload.email.trim().toLowerCase()
  const found = mockUsers.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === payload.password,
  )

  if (!found) {
    throw new Error('Credenciales inválidas. Usa alex.vazquez@espam.edu.ec / password123.')
  }

  const session: AuthSession = {
    user: toPublicUser(found),
    token: `mock-token-${found.id}-${Date.now()}`,
  }
  persistSession(session)
  return session
}

export async function register(payload: RegisterDto): Promise<AuthSession> {
  await new Promise((resolve) => setTimeout(resolve, 300))

  const normalizedEmail = payload.email.trim().toLowerCase()
  const exists = mockUsers.some((u) => u.email.toLowerCase() === normalizedEmail)

  if (exists) {
    throw new Error('Ya existe una cuenta registrada con ese correo electrónico.')
  }

  const newRecord: User & { password: string } = {
    id: `usr-${mockUsers.length + 1}`,
    name: payload.name.trim(),
    email: normalizedEmail,
    password: payload.password,
    role: 'member',
    createdAt: new Date().toISOString(),
  }
  mockUsers.push(newRecord)

  const session: AuthSession = {
    user: toPublicUser(newRecord),
    token: `mock-token-${newRecord.id}-${Date.now()}`,
  }
  persistSession(session)
  return session
}

export async function logout(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  persistSession(null)
}
