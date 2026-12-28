export type PaymentMethod = 'transfer' | 'cash' | 'card'
export type ContributionStatus = 'pending' | 'approved' | 'rejected'

/**
 * Contribution record returned by `la-vaca-server` (`/api/contributions`).
 */
export interface BackendContributionDto {
  id: string
  goalId: string
  userId: string
  amount: number
  paymentMethod: PaymentMethod
  status: ContributionStatus
  createdAt: string
  updatedAt: string
}

/**
 * Response returned by `GET /api/contributions/goal/:goalId`.
 */
export interface BackendGoalContributionsSummaryDto {
  goalId: string
  targetAmount: number
  approvedTotal: number
  remainingAmount: number
  contributions: BackendContributionDto[]
}

export interface Contribution {
  /** Unique contribution identifier */
  id: string
  /** Target pool identifier */
  poolId: string
  /** Contributor user UUID */
  userId: string
  /** Display label for UI chips */
  contributorName: string
  /** Contribution amount */
  amount: number
  /** Payment method selected */
  paymentMethod: PaymentMethod
  /** Approval lifecycle status */
  status: ContributionStatus
  /** ISO creation timestamp */
  createdAt: string
}

export interface CreateContributionDto {
  poolId: string
  amount: number
  paymentMethod: PaymentMethod
}
