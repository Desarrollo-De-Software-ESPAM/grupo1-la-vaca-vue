import { httpClient } from '@/shared/http-client'
import type {
  BackendContributionDto,
  BackendGoalContributionsSummaryDto,
  Contribution,
  CreateContributionDto,
  PaymentMethod,
} from '../models/contribution.model'

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  transfer: 'Transferencia',
  cash: 'Efectivo',
  card: 'Tarjeta',
}

function mapContribution(dto: BackendContributionDto): Contribution {
  return {
    id: dto.id,
    poolId: dto.goalId,
    userId: dto.userId,
    contributorName: PAYMENT_METHOD_LABELS[dto.paymentMethod] ?? dto.paymentMethod,
    amount: Number(dto.amount),
    paymentMethod: dto.paymentMethod,
    status: dto.status,
    createdAt: dto.createdAt,
  }
}

/**
 * Fetches all contributions belonging to a specific pool via `GET /api/contributions/goal/:goalId`.
 */
export async function getContributionsByPool(poolId: string): Promise<Contribution[]> {
  const summary = await httpClient.get<BackendGoalContributionsSummaryDto>(
    `/contributions/goal/${poolId}`,
  )
  return summary.contributions.map(mapContribution)
}

/**
 * Registers a new contribution via `POST /api/contributions`.
 */
export async function createContribution(dto: CreateContributionDto): Promise<Contribution> {
  const created = await httpClient.post<BackendContributionDto>('/contributions', {
    goalId: dto.poolId,
    amount: dto.amount,
    paymentMethod: dto.paymentMethod,
  })
  return mapContribution(created)
}

/**
 * Approves a pending contribution via `PATCH /api/contributions/:id/approve`.
 */
export async function approveContribution(id: string): Promise<Contribution> {
  const updated = await httpClient.patch<BackendContributionDto>(`/contributions/${id}/approve`)
  return mapContribution(updated)
}

/**
 * Rejects a pending contribution via `PATCH /api/contributions/:id/reject`.
 */
export async function rejectContribution(id: string): Promise<Contribution> {
  const updated = await httpClient.patch<BackendContributionDto>(`/contributions/${id}/reject`)
  return mapContribution(updated)
}
