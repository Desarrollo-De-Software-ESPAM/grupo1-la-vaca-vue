import type { CreatePoolDto, Pool } from '../models/pool.model'

const initialPools: Pool[] = [
  {
    id: 'pool-1',
    name: 'Pizza de viernes de estudio',
    description: 'Para el grupo de Desarrollo Web después de la práctica de laboratorio.',
    goalAmount: 50,
    collectedAmount: 45,
    contributionsCount: 5,
    status: 'active',
    emoji: '🍕',
    createdAt: '2026-12-20T18:00:00Z',
  },
  {
    id: 'pool-2',
    name: 'Fondo para el paseo de la U',
    description: 'Transporte y refrigerio para la salida académica de fin de ciclo.',
    goalAmount: 250,
    collectedAmount: 180,
    contributionsCount: 12,
    status: 'active',
    emoji: '🎒',
    createdAt: '2026-12-18T14:30:00Z',
  },
  {
    id: 'pool-3',
    name: 'Regalo profe de Arquitectura',
    description: 'Detalle grupal para el cierre del semestre.',
    goalAmount: 60,
    collectedAmount: 60,
    contributionsCount: 6,
    status: 'completed',
    emoji: '🎁',
    createdAt: '2026-12-15T10:00:00Z',
  },
]

const poolsStore: Pool[] = [...initialPools]

/**
 * Fetches all available money pools.
 */
export async function getPools(): Promise<Pool[]> {
  return [...poolsStore]
}

/**
 * Finds a single pool by its id.
 */
export async function getPoolById(id: string): Promise<Pool | undefined> {
  return poolsStore.find((pool) => pool.id === id)
}

/**
 * Creates a new pool in the mock store.
 */
export async function createPool(dto: CreatePoolDto): Promise<Pool> {
  const newPool: Pool = {
    id: `pool-${Date.now()}`,
    name: dto.name.trim(),
    description: dto.description.trim(),
    goalAmount: dto.goalAmount,
    collectedAmount: 0,
    contributionsCount: 0,
    status: 'active',
    emoji: dto.emoji || '🐄',
    createdAt: new Date().toISOString(),
  }
  poolsStore.unshift(newPool)
  return newPool
}

/**
 * Updates collected total when a contribution is registered.
 */
export function addCollectedAmount(poolId: string, amount: number): void {
  const pool = poolsStore.find((item) => item.id === poolId)
  if (!pool) return

  pool.collectedAmount += amount
  pool.contributionsCount += 1
  if (pool.collectedAmount >= pool.goalAmount) {
    pool.status = 'completed'
  }
}
