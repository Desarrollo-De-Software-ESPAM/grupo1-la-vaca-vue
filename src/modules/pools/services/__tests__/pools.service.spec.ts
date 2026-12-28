import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackendGoalDto, GoalProgressSummaryDto } from '../../models/pool.model'
import {
  closePool,
  createPool,
  getPoolById,
  getPools,
  updatePool,
} from '../pools.service'

const goalOpen: BackendGoalDto = {
  id: 'goal-1',
  userId: 'user-1',
  name: 'Pizza de viernes de estudio',
  description: 'Para el grupo de Desarrollo Web',
  imageUrl: null,
  targetAmount: 50,
  currency: 'USD',
  deadline: '2027-06-01T00:00:00.000Z',
  status: 'open',
  createdAt: '2026-12-20T18:00:00.000Z',
  updatedAt: '2026-12-20T18:00:00.000Z',
}

const goalClosed: BackendGoalDto = {
  ...goalOpen,
  id: 'goal-2',
  name: 'Regalo cerrado',
  description: null,
  status: 'closed',
}

const summary1: GoalProgressSummaryDto = {
  goalId: 'goal-1',
  targetAmount: 50,
  approvedTotal: 50,
  remainingAmount: 0,
  contributions: [{ id: 'c1' }, { id: 'c2' }],
}

describe('pools.service', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('fetches goals and enriches progress totals from contributions summary', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([goalOpen, goalClosed]), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(summary1), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'err' }), { status: 500 }))

    const pools = await getPools()
    expect(pools).toHaveLength(2)
    expect(pools[0]).toMatchObject({
      id: 'goal-1',
      collectedAmount: 50,
      contributionsCount: 2,
      status: 'completed',
    })
    expect(pools[1]).toMatchObject({
      id: 'goal-2',
      description: '',
      collectedAmount: 0,
      contributionsCount: 0,
      status: 'closed',
    })
  })

  it('gets a single goal by id, returns undefined on 404, and rethrows other errors', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(goalOpen), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...summary1, approvedTotal: 20 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Goal not found' }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const found = await getPoolById('goal-1')
    expect(found?.status).toBe('active')
    expect(found?.collectedAmount).toBe(20)

    expect(await getPoolById('missing-id')).toBeUndefined()
    await expect(getPoolById('goal-1')).rejects.toThrow('Unauthorized')
  })

  it('creates a goal via POST /goals with trimmed payload and defaults', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(goalOpen), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const created = await createPool({
      name: '  Asado fin de ciclo  ',
      description: '  Para compartir  ',
      goalAmount: 100,
      currency: 'EUR',
      deadline: '2027-07-01',
    })

    expect(created.id).toBe('goal-1')
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/goals$/)
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>
    expect(body.name).toBe('Asado fin de ciclo')
    expect(body.description).toBe('Para compartir')
    expect(body.targetAmount).toBe(100)
    expect(body.currency).toBe('EUR')
    expect(body.status).toBe('open')
  })

  it('updates a goal via PATCH /goals/:id with selective fields', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...goalOpen, name: 'Editada', emoji: '🎉' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...goalOpen, emoji: null }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    const updated = await updatePool('goal-1', {
      name: '  Editada ',
      description: ' Desc ',
      goalAmount: 120,
      deadline: '2028-01-01',
      emoji: ' 🎉 ',
    })
    expect(updated.emoji).toBe('🎉')

    const [, init] = fetchMock.mock.calls[0]!
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>
    expect(body).toMatchObject({
      name: 'Editada',
      description: 'Desc',
      targetAmount: 120,
      emoji: '🎉',
    })

    const cleared = await updatePool('goal-1', { emoji: null })
    expect(cleared.emoji).toBe('🐄')
  })

  it('closes a goal logically via PATCH /goals/:id/close', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(goalClosed), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const closed = await closePool('goal-2')
    expect(closed.status).toBe('closed')
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/goals\/goal-2\/close$/)
    expect(init?.method).toBe('PATCH')
  })
})
