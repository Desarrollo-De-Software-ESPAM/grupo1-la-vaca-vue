export type PoolStatus = 'active' | 'completed' | 'closed'

export type GoalCurrency = 'USD' | 'COP' | 'MX' | 'EUR'
export type BackendGoalStatus = 'open' | 'draft' | 'closed' | 'cancelled'

/**
 * Goal response returned by `la-vaca-server` (`/api/goals`).
 */
export interface BackendGoalDto {
  id: string
  userId: string
  name: string
  description: string | null
  imageUrl: string | null
  emoji?: string | null
  targetAmount: number
  currency: GoalCurrency
  deadline: string
  status: BackendGoalStatus
  inviteCode?: string
  createdAt: string
  updatedAt: string
}

/**
 * Aggregated progress returned by `GET /api/contributions/goal/:goalId`.
 */
export interface GoalProgressSummaryDto {
  goalId: string
  targetAmount: number
  approvedTotal: number
  remainingAmount: number
  contributions: Array<{ id: string }>
}

export interface Pool {
  /** Unique pool identifier (UUID from backend) */
  id: string
  /** Creator user UUID from backend */
  ownerId?: string
  /** Unique shareable invite code from backend */
  inviteCode?: string
  /** Pool display name */
  name: string
  /** Short description of the pool purpose */
  description: string
  /** Target amount to collect */
  goalAmount: number
  /** Current approved collected amount */
  collectedAmount: number
  /** Total number of contributions */
  contributionsCount: number
  /** Current UI lifecycle status */
  status: PoolStatus
  /** Goal currency code */
  currency?: GoalCurrency
  /** ISO deadline date string */
  deadline?: string
  /** Optional cover image URL */
  imageUrl?: string | null
  /** Optional emoji icon */
  emoji?: string
  /** ISO creation timestamp */
  createdAt: string
}

export interface CreatePoolDto {
  name: string
  description: string
  goalAmount: number
  currency?: GoalCurrency
  deadline?: string
  imageUrl?: string
  emoji?: string
}

export interface UpdatePoolDto {
  name?: string
  description?: string
  goalAmount?: number
  deadline?: string
  emoji?: string | null
}

/**
 * Response returned by `POST /api/goals/join`.
 */
export interface JoinPoolApiResponse {
  goal: BackendGoalDto
  member: {
    id: string
    goalId: string
    userId: string
    role: 'owner' | 'member'
    joinedAt: string
  }
}

/**
 * Member record returned by `GET /api/goals/:id/members`.
 */
export interface PoolMember {
  id: string
  goalId: string
  userId: string
  role: 'owner' | 'member'
  joinedAt: string
  firstName?: string
  lastName?: string
  email?: string
  photoUrl?: string | null
}
