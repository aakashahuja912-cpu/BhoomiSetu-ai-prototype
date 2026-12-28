import { desc, eq } from 'drizzle-orm'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { DashboardShell } from '@/components/dashboard/shell'
import { auth } from '@/lib/auth'
import { CROPS, type CropId, FARMER_BY_ID } from '@/lib/data/up'
import { db } from '@/lib/db'
import { leafScans, workspacePrefs } from '@/lib/db/schema'
import type { ScenarioState } from '@/lib/engines/twin'

export const metadata: Metadata = {
  title: 'Decision deck',
  description:
    'CropVision, ClimateGuard, ColdChain Sentinel, MandiMitra, RuralRoute and the farm-to-market digital twin for Uttar Pradesh.',
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const userId = session.user.id
  const [[prefs], recentScans] = await Promise.all([
    db.select().from(workspacePrefs).where(eq(workspacePrefs.userId, userId)).limit(1),
    db
      .select()
      .from(leafScans)
      .where(eq(leafScans.userId, userId))
      .orderBy(desc(leafScans.createdAt), desc(leafScans.id))
      .limit(8),
  ])

  const initialFarmerId = prefs && FARMER_BY_ID[prefs.farmerId] ? prefs.farmerId : null
  const initialScans = recentScans
    .filter((row) => row.cropId in CROPS)
    .map((row) => ({
      id: row.id,
      cropId: row.cropId as CropId,
      conditionName: row.conditionName,
      confidence: row.confidence,
      healthScore: row.healthScore,
      createdAt: row.createdAt.toISOString(),
    }))

  return (
    <DashboardShell
      user={{ name: session.user.name, email: session.user.email }}
      initialFarmerId={initialFarmerId}
      initialHoldDays={prefs?.holdDays ?? null}
      initialScenarios={(prefs?.scenarios as ScenarioState | undefined) ?? null}
      initialScans={initialScans}
    >
      {children}
    </DashboardShell>
  )
}
