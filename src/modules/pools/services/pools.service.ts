import { ApiError, httpClient } from '@/shared/http-client'
import type {
  BackendGoalDto,
  CreatePoolDto,
  GoalProgressSummaryDto,
  JoinPoolApiResponse,
  Pool,
  PoolMember,
  PoolStatus,
  UpdatePoolDto,
} from '../models/pool.model'

function mapGoalStatus(
  backendStatus: BackendGoalDto['status'],
  collectedAmount: number,
  targetAmount: number,
): PoolStatus {
  if (backendStatus === 'closed' || backendStatus === 'cancelled') {
    return 'closed'
  }
  if (collectedAmount >= targetAmount && targetAmount > 0) {
    return 'completed'
  }
  return 'active'
}

function mapGoalToPool(goal: BackendGoalDto, summary?: GoalProgressSummaryDto): Pool {
  const targetAmount = Number(goal.targetAmount)
  const collectedAmount = Number(summary?.approvedTotal ?? 0)
  const contributionsCount = summary?.contributions.length ?? 0

  return {
    id: goal.id,
    ownerId: goal.userId,
    inviteCode: goal.inviteCode,
    name: goal.name,
    description: goal.description ?? '',
    goalAmount: targetAmount,
    collectedAmount,
    contributionsCount,
    status: mapGoalStatus(goal.status, collectedAmount, targetAmount),
    currency: goal.currency,
    deadline: goal.deadline,
    imageUrl: goal.imageUrl,
    emoji: goal.emoji ?? '🐄',
    createdAt: goal.createdAt,
  }
}

async function fetchGoalSummary(goalId: string): Promise<GoalProgressSummaryDto | undefined> {
  try {
    return await httpClient.get<GoalProgressSummaryDto>(`/contributions/goal/${goalId}`)
  } catch {
    return undefined
  }
}

function resolveDefaultDeadline(): string {
  const date = new Date()
  date.setDate(date.getDate() + 30)
  return date.toISOString()
}

/**
 * Fetches all money pools belonging to the authenticated user from `GET /api/goals`.
 */
export async function getPools(): Promise<Pool[]> {
  const goals = await httpClient.get<BackendGoalDto[]>('/goals')
  const summaries = await Promise.all(goals.map((goal) => fetchGoalSummary(goal.id)))
  return goals.map((goal, index) => mapGoalToPool(goal, summaries[index]))
}

/**
 * Finds a single pool by UUID via `GET /api/goals/:id`.
 * Returns `undefined` when the backend responds with 404.
 */
export async function getPoolById(id: string): Promise<Pool | undefined> {
  try {
    const goal = await httpClient.get<BackendGoalDto>(`/goals/${id}`)
    const summary = await fetchGoalSummary(goal.id)
    return mapGoalToPool(goal, summary)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return undefined
    }
    throw err
  }
}

/**
 * Creates a new pool via `POST /api/goals`.
 */
export async function createPool(dto: CreatePoolDto): Promise<Pool> {
  const description = dto.description.trim()
  const imageUrl = dto.imageUrl?.trim()
  const emoji = dto.emoji?.trim()

  const goal = await httpClient.post<BackendGoalDto>('/goals', {
    name: dto.name.trim(),
    ...(description ? { description } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(emoji ? { emoji } : {}),
    targetAmount: dto.goalAmount,
    currency: dto.currency ?? 'USD',
    deadline: dto.deadline ? new Date(dto.deadline).toISOString() : resolveDefaultDeadline(),
    status: 'open',
  })

  return mapGoalToPool(goal)
}

/**
 * Updates an existing pool via `PATCH /api/goals/:id`.
 */
export async function updatePool(id: string, dto: UpdatePoolDto): Promise<Pool> {
  const payload: Record<string, unknown> = {}
  if (dto.name !== undefined) payload.name = dto.name.trim()
  if (dto.description !== undefined) payload.description = dto.description.trim()
  if (dto.goalAmount !== undefined) payload.targetAmount = dto.goalAmount
  if (dto.deadline !== undefined) payload.deadline = new Date(dto.deadline).toISOString()
  if (dto.emoji !== undefined) payload.emoji = dto.emoji ? dto.emoji.trim() : null

  const updated = await httpClient.patch<BackendGoalDto>(`/goals/${id}`, payload)
  return mapGoalToPool(updated)
}

/**
 * Closes a pool logically via `PATCH /api/goals/:id/close`.
 */
export async function closePool(id: string): Promise<Pool> {
  const closed = await httpClient.patch<BackendGoalDto>(`/goals/${id}/close`)
  return mapGoalToPool(closed)
}

/**
 * Fetches members belonging to a pool via `GET /api/goals/:id/members`.
 */
export async function getPoolMembers(poolId: string): Promise<PoolMember[]> {
  return httpClient.get<PoolMember[]>(`/goals/${poolId}/members`)
}

/**
 * Joins an existing open pool via `POST /api/goals/join` using a shareable invite code.
 */
export async function joinPoolByInviteCode(inviteCode: string): Promise<Pool> {
  const response = await httpClient.post<JoinPoolApiResponse>('/goals/join', {
    inviteCode: inviteCode.trim().toLowerCase(),
  })
  return mapGoalToPool(response.goal)
}
