import { describe, expect, it } from 'vitest'
import { createContribution, getContributionsByPool } from '../contributions.service'

describe('contributions.service', () => {
  it('returns seeded contributions for a pool', async () => {
    const list = await getContributionsByPool('pool-1')
    expect(list.length).toBeGreaterThanOrEqual(2)
    expect(list.every((item) => item.poolId === 'pool-1')).toBe(true)
  })

  it('creates a contribution and trims optional note', async () => {
    const created = await createContribution({
      poolId: 'pool-1',
      contributorName: '  Lucía  ',
      amount: 20,
      note: '  Con gusto  ',
    })

    expect(created.contributorName).toBe('Lucía')
    expect(created.note).toBe('Con gusto')

    const createdWithoutNote = await createContribution({
      poolId: 'pool-1',
      contributorName: 'Pedro',
      amount: 5,
      note: '   ',
    })
    expect(createdWithoutNote.note).toBeUndefined()
  })
})
