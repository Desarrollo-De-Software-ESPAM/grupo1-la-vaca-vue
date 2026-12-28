import { describe, expect, it } from 'vitest'
import { createPool, getPoolById } from '@/modules/pools/services/pools.service'
import { createContribution, getContributionsByPool } from '../contributions.service'

describe('contributions.service', () => {
  it('returns seeded contributions for a pool', async () => {
    const list = await getContributionsByPool('pool-1')
    expect(list.length).toBeGreaterThanOrEqual(2)
    expect(list.every((item) => item.poolId === 'pool-1')).toBe(true)
  })

  it('creates a contribution, trims fields, and increments target pool total', async () => {
    const pool = await createPool({
      name: 'Test Pool',
      description: 'Desc',
      goalAmount: 50,
    })

    const created = await createContribution({
      poolId: pool.id,
      contributorName: '  Lucía  ',
      amount: 20,
      note: '  Con gusto  ',
    })

    expect(created.contributorName).toBe('Lucía')
    expect(created.note).toBe('Con gusto')

    const updatedPool = await getPoolById(pool.id)
    expect(updatedPool?.collectedAmount).toBe(20)
    expect(updatedPool?.contributionsCount).toBe(1)

    const createdWithoutNote = await createContribution({
      poolId: pool.id,
      contributorName: 'Pedro',
      amount: 5,
      note: '   ',
    })
    expect(createdWithoutNote.note).toBeUndefined()
  })
})
