'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { type SavedScan, saveLeafScan, saveWorkspacePrefs } from '@/app/actions/workspace'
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

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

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
  recordScan: (scan: ScanContext) => Promise<void>
  scans: SavedScan[]
}

interface DashboardProviderProps {
  children: React.ReactNode
  initialFarmerId: string | null
  initialHoldDays: number | null
  initialScenarios: ScenarioState | null
  initialScans: SavedScan[]
}

const DashboardContext = createContext<DashboardContextValue | null>(null)
// Kept apart from the main context: the "Saving… → Saved" badge changes on
// every preference change, and it should not re-render the whole decision deck.
const SaveStateContext = createContext<SaveState>('idle')

function mergeScenarios(stored: ScenarioState | null): ScenarioState {
  if (!stored) return DEFAULT_SCENARIOS
  return {
    rainDelay:
      typeof stored.rainDelay === 'boolean' ? stored.rainDelay : DEFAULT_SCENARIOS.rainDelay,
    disease: typeof stored.disease === 'boolean' ? stored.disease : DEFAULT_SCENARIOS.disease,
    storageAnomaly:
      typeof stored.storageAnomaly === 'boolean'
        ? stored.storageAnomaly
        : DEFAULT_SCENARIOS.storageAnomaly,
    priceDip: typeof stored.priceDip === 'boolean' ? stored.priceDip : DEFAULT_SCENARIOS.priceDip,
  }
}

export function DashboardProvider({
  children,
  initialFarmerId,
  initialHoldDays,
  initialScenarios,
  initialScans,
}: DashboardProviderProps) {
  const initialFarmer = (initialFarmerId && FARMER_BY_ID[initialFarmerId]) || FARMERS[0]
  const initialScanList = initialScans ?? []
  const startingScenarios = mergeScenarios(initialScenarios)
  const startingHoldDays =
    typeof initialHoldDays === 'number'
      ? Math.min(60, Math.max(0, initialHoldDays))
      : defaultHoldDays(CROPS[initialFarmer.crop].id)
  const [farmerId, setFarmerId] = useState(initialFarmer.id)
  const [scenarios, setScenarios] = useState<ScenarioState>(startingScenarios)
  const [holdDays, setHoldDays] = useState(startingHoldDays)
  const [scans, setScans] = useState<SavedScan[]>(initialScanList)
  const [scan, setScan] = useState<ScanContext | null>(() => {
    const match = initialScanList.find((item) => item.cropId === initialFarmer.crop)
    return match
      ? {
          cropId: match.cropId,
          conditionName: match.conditionName,
          confidence: match.confidence,
          healthScore: match.healthScore,
        }
      : null
  })
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const lastSaved = useRef(
    JSON.stringify({
      farmerId: initialFarmer.id,
      holdDays: startingHoldDays,
      scenarios: startingScenarios,
    }),
  )
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const farmer = FARMER_BY_ID[farmerId] ?? FARMERS[0]
  const crop = CROPS[farmer.crop]
  const district = DISTRICT_BY_ID[farmer.districtId]
  const qtyQtl = useMemo(() => estimatedQty(farmer), [farmer])

  useEffect(() => {
    const payload = { farmerId, holdDays, scenarios }
    const serialized = JSON.stringify(payload)
    if (serialized === lastSaved.current) {
      setSaveState((previous) => (previous === 'saving' ? 'saved' : previous))
      return
    }
    setSaveState('saving')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try {
        await saveWorkspacePrefs(payload)
        lastSaved.current = serialized
        setSaveState('saved')
      } catch (caught) {
        console.error('[v0] saving workspace preferences failed', caught)
        setSaveState('error')
      }
    }, 400)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [farmerId, holdDays, scenarios])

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

  const recordScan = useCallback(async (next: ScanContext) => {
    setScan(next)
    try {
      const saved = await saveLeafScan({
        cropId: next.cropId,
        conditionName: next.conditionName,
        confidence: next.confidence,
        healthScore: next.healthScore,
      })
      setScans((previous) =>
        [saved, ...previous.filter((item) => item.id !== saved.id)].slice(0, 8),
      )
    } catch (caught) {
      console.error('[v0] saving leaf scan failed', caught)
    }
  }, [])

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
      recordScan,
      scans,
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
      recordScan,
      scans,
    ],
  )

  return (
    <DashboardContext.Provider value={value}>
      <SaveStateContext.Provider value={saveState}>{children}</SaveStateContext.Provider>
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error('useDashboard must be used inside DashboardProvider')
  }
  return context
}

export function useSaveState() {
  return useContext(SaveStateContext)
}
