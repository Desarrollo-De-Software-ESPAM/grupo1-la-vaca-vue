export interface Contribution {
  /** Unique contribution identifier */
  id: string
  /** Target pool identifier */
  poolId: string
  /** Name of the participant */
  contributorName: string
  /** Contribution amount in USD */
  amount: number
  /** Optional note */
  note?: string
  /** ISO creation timestamp */
  createdAt: string
}

export interface CreateContributionDto {
  poolId: string
  contributorName: string
  amount: number
  note?: string
}
