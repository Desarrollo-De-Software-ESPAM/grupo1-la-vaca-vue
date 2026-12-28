import { addCollectedAmount } from '@/modules/pools/services/pools.service'
import type { Contribution, CreateContributionDto } from '../models/contribution.model'

const initialContributions: Contribution[] = [
  {
    id: 'contrib-1',
    poolId: 'pool-1',
    contributorName: 'Mateo',
    amount: 10,
    createdAt: '2026-12-21T19:00:00Z',
  },
  {
    id: 'contrib-2',
    poolId: 'pool-1',
    contributorName: 'Sofía',
    amount: 15,
    createdAt: '2026-12-21T19:15:00Z',
  },
  {
    id: 'contrib-3',
    poolId: 'pool-2',
    contributorName: 'Carlos',
    amount: 20,
    createdAt: '2026-12-19T12:00:00Z',
  },
]

const contributionsStore: Contribution[] = [...initialContributions]

/**
 * Returns all contributions belonging to a specific pool.
 */
export async function getContributionsByPool(poolId: string): Promise<Contribution[]> {
  return contributionsStore.filter((item) => item.poolId === poolId)
}

/**
 * Registers a new contribution and updates the target pool total.
 */
export async function createContribution(dto: CreateContributionDto): Promise<Contribution> {
  const newContribution: Contribution = {
    id: `contrib-${Date.now()}`,
    poolId: dto.poolId,
    contributorName: dto.contributorName.trim(),
    amount: dto.amount,
    note: dto.note?.trim() || undefined,
    createdAt: new Date().toISOString(),
  }

  contributionsStore.unshift(newContribution)
  addCollectedAmount(dto.poolId, dto.amount)

  return newContribution
}
