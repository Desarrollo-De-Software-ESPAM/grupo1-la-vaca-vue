import { describe, expect, it } from 'vitest'
import { addCollectedAmount, createPool, getPoolById, getPools } from '../pools.service'

describe('pools.service', () => {
  it('returns seeded pools and finds pool by id', async () => {
    const pools = await getPools()
    expect(pools.length).toBeGreaterThanOrEqual(3)

    const found = await getPoolById('pool-1')
    expect(found?.name).toBe('Pizza de viernes de estudio')

    const missing = await getPoolById('does-not-exist')
    expect(missing).toBeUndefined()
  })

  it('creates a new pool with trimmed fields and default emoji', async () => {
    const created = await createPool({
      name: '  Asado fin de ciclo  ',
      description: '  Para compartir  ',
      goalAmount: 100,
    })
    expect(created.name).toBe('Asado fin de ciclo')
    expect(created.description).toBe('Para compartir')
    expect(created.emoji).toBe('🐄')
    expect(created.collectedAmount).toBe(0)
    expect(created.status).toBe('active')
  })

  it('updates collected amount, marks pool completed when goal reached, and ignores missing id', async () => {
    const pool = await createPool({
      name: 'Café',
      description: 'Para estudiar',
      goalAmount: 20,
      emoji: '☕',
    })
    expect(pool.emoji).toBe('☕')

    addCollectedAmount(pool.id, 10)
    expect((await getPoolById(pool.id))?.collectedAmount).toBe(10)
    expect((await getPoolById(pool.id))?.status).toBe('active')

    addCollectedAmount(pool.id, 15)
    const updated = await getPoolById(pool.id)
    expect(updated?.collectedAmount).toBe(25)
    expect(updated?.contributionsCount).toBe(2)
    expect(updated?.status).toBe('completed')

    expect(() => addCollectedAmount('unknown-id', 10)).not.toThrow()
  })
})
