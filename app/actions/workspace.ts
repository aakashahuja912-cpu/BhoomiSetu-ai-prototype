'use server'

import { headers } from 'next/headers'

import { auth } from '@/lib/auth'
import { CROPS, FARMER_BY_ID, type CropId } from '@/lib/data/up'
import { db } from '@/lib/db'
import { leafScans, workspacePrefs } from '@/lib/db/schema'
import { DEFAULT_SCENARIOS, type ScenarioState } from '@/lib/engines/twin'

const SCENARIO_KEYS = ['rainDelay', 'disease', 'storageAnomaly', 'priceDip'] as const
const MAX_HOLD_DAYS = 60

export interface SavedScan {
  id: number
  cropId: CropId
  conditionName: string
  confidence: number
  healthScore: number
  createdAt: string
}

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

function parseScenarios(input: unknown): ScenarioState {
  if (!input || typeof input !== 'object') throw new Error('Invalid scenarios')
  const source = input as Record<string, unknown>
  const scenarios: ScenarioState = { ...DEFAULT_SCENARIOS }
  for (const key of SCENARIO_KEYS) {
    const value = source[key]
    if (typeof value !== 'boolean') throw new Error('Invalid scenario value')
    scenarios[key] = value
  }
  return scenarios
}

export async function saveWorkspacePrefs(input: {
  farmerId: string
  holdDays: number
  scenarios: Record<string, unknown>
}) {
  const userId = await getUserId()

  if (typeof input?.farmerId !== 'string' || !FARMER_BY_ID[input.farmerId]) {
    throw new Error('Invalid farmer profile')
  }
  if (
    !Number.isInteger(input.holdDays) ||
    input.holdDays < 0 ||
    input.holdDays > MAX_HOLD_DAYS
  ) {
    throw new Error('Invalid holding window')
  }
  const scenarios = parseScenarios(input.scenarios)
  const updatedAt = new Date()

  await db
    .insert(workspacePrefs)
    .values({ userId, farmerId: input.farmerId, holdDays: input.holdDays, scenarios, updatedAt })
    .onConflictDoUpdate({
      target: workspacePrefs.userId,
      set: { farmerId: input.farmerId, holdDays: input.holdDays, scenarios, updatedAt },
    })
}

export async function saveLeafScan(input: {
  cropId: string
  conditionName: string
  confidence: number
  healthScore: number
}): Promise<SavedScan> {
  const userId = await getUserId()

  if (typeof input?.cropId !== 'string' || !(input.cropId in CROPS)) {
    throw new Error('Unknown crop')
  }
  const conditionName =
    typeof input.conditionName === 'string' ? input.conditionName.trim().slice(0, 80) : ''
  if (!conditionName) throw new Error('Missing condition')
  if (!Number.isInteger(input.confidence) || input.confidence < 0 || input.confidence > 100) {
    throw new Error('Invalid confidence')
  }
  if (!Number.isInteger(input.healthScore) || input.healthScore < 0 || input.healthScore > 100) {
    throw new Error('Invalid health score')
  }

  const [row] = await db
    .insert(leafScans)
    .values({
      userId,
      cropId: input.cropId,
      conditionName,
      confidence: input.confidence,
      healthScore: input.healthScore,
    })
    .returning()

  return {
    id: row.id,
    cropId: row.cropId as CropId,
    conditionName: row.conditionName,
    confidence: row.confidence,
    healthScore: row.healthScore,
    createdAt: row.createdAt.toISOString(),
  }
}
