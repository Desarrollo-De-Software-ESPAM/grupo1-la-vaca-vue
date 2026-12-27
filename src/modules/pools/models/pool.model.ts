export type PoolStatus = 'active' | 'completed' | 'closed'

export interface Pool {
  /** Unique pool identifier */
  id: string
  /** Pool display name */
  name: string
  /** Short description of the pool purpose */
  description: string
  /** Target amount to collect */
  goalAmount: number
  /** Current collected amount */
  collectedAmount: number
  /** Total number of contributions */
  contributionsCount: number
  /** Current lifecycle status */
  status: PoolStatus
  /** Optional emoji icon */
  emoji?: string
  /** ISO creation timestamp */
  createdAt: string
}

export interface CreatePoolDto {
  name: string
  description: string
  goalAmount: number
  emoji?: string
}
