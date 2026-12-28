'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

import {
  CROPS,
  type Crop,
  DISTRICT_BY_ID,
  type District,
  FARMER_BY_ID,
  FARMERS,
  type FarmerProfile,
  REFERENCE_DATE,
  estimatedQty,
} from '@/lib/data/up'
import { defaultHoldDays } from '@/lib/engines/routes'
import {
  DEFAULT_SCENARIOS,
  type ScanContext,
  type ScenarioKey,
  type ScenarioState,
} from '@/lib/engines/twin'

interface DashboardContextValue {
  farmerId: string
  selectFarmer: (id: string) => void
  farmer: FarmerProfile
  crop: Crop
  district: District
  qtyQtl: number
  scenarios: ScenarioState
  setScenario: (key: ScenarioKey, value: boolean) => void
  resetScenarios: () => void
  holdDays: number
  setHoldDays: (days: number) => void
  scan: ScanContext | null
  setScan: (scan: ScanContext | null) => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [farmerId, setFarmerId] = useState(FARMERS[0].id)
  const [scenarios, setScenarios] = useState<ScenarioState>(DEFAULT_SCENARIOS)
  const [holdDays, setHoldDays] = useState(() => defaultHoldDays(CROPS[FARMERS[0].crop].id))
  const [scan, setScan] = useState<ScanContext | null>(null)

  const farmer = FARMER_BY_ID[farmerId] ?? FARMERS[0]
  const crop = CROPS[farmer.crop]
  const district = DISTRICT_BY_ID[farmer.districtId]
  const qtyQtl = useMemo(() => estimatedQty(farmer), [farmer])

  const selectFarmer = useCallback((id: string) => {
    const next = FARMER_BY_ID[id]
    if (!next) return
    setFarmerId(id)
    setHoldDays(defaultHoldDays(next.crop))
    setScan((previous) => (previous && previous.cropId === next.crop ? previous : null))
    // A wet spell inside the harvest window only makes sense when lifting is close.
    const daysToHarvest = Math.round(
      (new Date(next.harvestDate).getTime() - new Date(REFERENCE_DATE).getTime()) / 86_400_000,
    )
    setScenarios({
      rainDelay: daysToHarvest <= 21,
      disease: false,
      storageAnomaly: false,
      priceDip: false,
    })
  }, [])

  const setScenario = useCallback((key: ScenarioKey, value: boolean) => {
    setScenarios((previous) => ({ ...previous, [key]: value }))
  }, [])

  const resetScenarios = useCallback(() => {
    const daysToHarvest = Math.round(
      (new Date(farmer.harvestDate).getTime() - new Date(REFERENCE_DATE).getTime()) / 86_400_000,
    )
    setScenarios({
      rainDelay: daysToHarvest <= 21,
      disease: false,
      storageAnomaly: false,
      priceDip: false,
    })
  }, [farmer.harvestDate])

  const value = useMemo<DashboardContextValue>(
    () => ({
      farmerId,
      selectFarmer,
      farmer,
      crop,
      district,
      qtyQtl,
      scenarios,
      setScenario,
      resetScenarios,
      holdDays,
      setHoldDays,
      scan,
      setScan,
    }),
    [
      farmerId,
      selectFarmer,
      farmer,
      crop,
      district,
      qtyQtl,
      scenarios,
      setScenario,
      resetScenarios,
      holdDays,
      scan,
    ],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error('useDashboard must be used inside DashboardProvider')
  }
  return context
}
