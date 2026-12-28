import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackendContributionDto } from '../../models/contribution.model'
import {
  approveContribution,
  createContribution,
  getContributionsByPool,
  rejectContribution,
} from '../contributions.service'

const sampleContribution: BackendContributionDto = {
  id: 'contrib-1',
  goalId: 'goal-1',
  userId: 'user-1',
  amount: 20,
  paymentMethod: 'transfer',
  status: 'pending',
  createdAt: '2026-12-21T19:00:00.000Z',
  updatedAt: '2026-12-21T19:00:00.000Z',
}

describe('contributions.service', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('lists contributions for a pool from GET /contributions/goal/:goalId', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          goalId: 'goal-1',
          targetAmount: 50,
          approvedTotal: 20,
          remainingAmount: 30,
          contributions: [sampleContribution, { ...sampleContribution, id: 'contrib-2', paymentMethod: 'cash' }],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const list = await getContributionsByPool('goal-1')
    expect(list).toHaveLength(2)
    expect(list[0]).toMatchObject({
      poolId: 'goal-1',
      contributorName: 'Transferencia',
      amount: 20,
      status: 'pending',
    })
    expect(list[1]?.contributorName).toBe('Efectivo')
  })

  it('creates a contribution via POST /contributions', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(sampleContribution), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const created = await createContribution({
      poolId: 'goal-1',
      amount: 20,
      paymentMethod: 'transfer',
    })

    expect(created.id).toBe('contrib-1')
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(/\/contributions$/)
    expect(init?.body).toBe(
      JSON.stringify({ goalId: 'goal-1', amount: 20, paymentMethod: 'transfer' }),
    )
  })

  it('approves and rejects contributions via PATCH endpoints', async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleContribution, status: 'approved' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleContribution, status: 'rejected' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )

    expect((await approveContribution('contrib-1')).status).toBe('approved')
    expect((await rejectContribution('contrib-1')).status).toBe('rejected')
    expect(fetchMock.mock.calls[0]![0]).toMatch(/\/contributions\/contrib-1\/approve$/)
    expect(fetchMock.mock.calls[1]![0]).toMatch(/\/contributions\/contrib-1\/reject$/)
  })
})
