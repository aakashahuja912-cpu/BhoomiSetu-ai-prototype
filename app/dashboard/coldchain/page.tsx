'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Droplets, Thermometer, Wifi, Zap } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useDashboard } from '@/components/dashboard/context'
import {
  AlertList,
  BigScore,
  FactorBreakdown,
  PageHeader,
  ScoreRing,
  SeedBadge,
} from '@/components/dashboard/ui'
import { CountUp } from '@/components/motion'
import { Badge, Card, Meter, Note, SelectField, Switch, type Tone } from '@/components/ui/kit'
import { COLD_STORAGES, type ColdStorage } from '@/lib/data/up'
import { assessSpoilage } from '@/lib/engines/spoilage'
import { pct } from '@/lib/format'
import { roadKm } from '@/lib/geo'
import { cn } from '@/lib/utils'

function buildHistory(storage: ColdStorage, offset: number, currentTemp: number, currentHum: number) {
  const times = ['06', '08', '10', '12', '14', '16', '18', '20', '22', '00', '02']
  const points = times.map((hour, index) => {
    const wave = Math.sin((index / 11) * Math.PI * 2) * 0.3 + ((index % 3) - 1) * 0.08
    const ramp = index >= 8 ? (offset * (index - 7)) / 3 : 0
    return {
      time: `${hour}:00`,
      temp: Math.round((storage.tempC + wave + ramp) * 10) / 10,
      humidity: Math.round(storage.humidity + wave * 4),
    }
  })
  return [...points, { time: 'Now', temp: currentTemp, humidity: currentHum }]
}

export default function ColdChainPage() {
  const { farmer, crop, district } = useDashboard()

  const defaultStorageId = useMemo(() => {
    return [...COLD_STORAGES]
      .map((storage) => ({ storage, distance: roadKm(district, storage) }))
      .sort((a, b) => a.distance - b.distance)[0].storage.id
  }, [district])

  const [storageId, setStorageId] = useState(defaultStorageId)
  const [live, setLive] = useState(false)
  const [jitter, setJitter] = useState(0)
  const [fault, setFault] = useState(false)

  useEffect(() => {
    setStorageId(defaultStorageId)
    setLive(false)
    setJitter(0)
    setFault(false)
  }, [defaultStorageId])

  useEffect(() => {
    if (!live) {
      setJitter(0)
      return
    }
    const id = window.setInterval(() => {
      setJitter(Math.round((Math.random() - 0.5) * 9) / 10)
    }, 1500)
    return () => window.clearInterval(id)
  }, [live])

  const storage = COLD_STORAGES.find((item) => item.id === storageId) ?? COLD_STORAGES[0]
  const offset = fault ? 5.5 : 0
  const currentTemp = Math.round((storage.tempC + offset + jitter) * 10) / 10
  const currentHum = Math.round(storage.humidity + jitter * 1.5 - (fault ? 3 : 0))

  const spoilage = useMemo(
    () => assessSpoilage({ storage, crop, tempC: currentTemp, humidity: currentHum }),
    [storage, crop, currentTemp, currentHum],
  )

  const history = useMemo(
    () => buildHistory(storage, offset, currentTemp, currentHum),
    [storage, offset, currentTemp, currentHum],
  )

  const band = crop.storageTemp
  const maxTemp = Math.max(...history.map((point) => point.temp), band[1] + 2)
  const tone: Tone = spoilage.risk < 25 ? 'leaf' : spoilage.risk < 50 ? 'gold' : 'clay'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ColdChain Sentinel · शीत श्रृंखला"
        title="Spoilage starts quietly. Catch it first."
        description="Chamber temperature, humidity and time-in-store feed a predictive spoilage score. Run the sensor simulation, trigger a compressor fault, and watch the risk engine respond before the lot is lost."
      >
        <SelectField
          id="cc-storage"
          label="Cold storage facility"
          value={storageId}
          onChange={setStorageId}
          options={COLD_STORAGES.map((item) => ({
            value: item.id,
            label: `${item.name} · ${item.town}`,
          }))}
          className="w-[250px]"
        />
        <SeedBadge />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="overflow-hidden">
            <div className="p-5 md:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow">Chamber reading · {storage.town}</p>
                  <h2 className="mt-1.5 text-xl leading-snug font-semibold">{storage.name}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {storage.operator} · storing {crop.name.toLowerCase()} · day {storage.storedDays}
                  </p>
                </div>
                <AnimatePresence>
                  {live ? (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-risk-low/25 bg-risk-low/10 px-2.5 py-1 text-[11px] font-bold text-risk-low"
                    >
                      <span className="size-1.5 animate-blink rounded-full bg-risk-low" aria-hidden="true" />
                      LIVE
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    <Thermometer className="size-3.5" aria-hidden="true" /> Temperature
                  </p>
                  <p className="mt-2 flex items-baseline gap-1">
                    <CountUp
                      value={currentTemp}
                      format={(value) => value.toFixed(1)}
                      duration={0.7}
                      className={cn(
                        'text-[2rem] leading-none font-semibold tracking-tight',
                        currentTemp > band[1] + 0.5 && 'text-risk-high',
                        currentTemp > band[1] + 0.5 && 'animate-none',
                      )}
                    />
                    <span className="text-sm text-muted-foreground">°C</span>
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Safe band {band[0]}–{band[1]}°C
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    <Droplets className="size-3.5" aria-hidden="true" /> Humidity
                  </p>
                  <p className="mt-2 flex items-baseline gap-1">
                    <CountUp
                      value={currentHum}
                      duration={0.7}
                      className="text-[2rem] leading-none font-semibold tracking-tight"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Curing band {spoilage.humidityBand[0]}–{spoilage.humidityBand[1]}%
                  </p>
                </div>
              </div>

              {fault ? (
                <div className="mt-4">
                  <Note tone="clay" icon={AlertTriangle}>
                    <strong className="font-semibold">Compressor fault simulated:</strong> the chamber
                    is running {offset.toFixed(1)}°C above set-point. Watch the spoilage score and the
                    corrective action update.
                  </Note>
                </div>
              ) : null}

              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Live IoT simulation</p>
                    <p className="text-xs text-muted-foreground">A sensor packet every 1.5 seconds.</p>
                  </div>
                  <Switch
                    id="iot-live"
                    checked={live}
                    onChange={setLive}
                    label="Toggle live IoT sensor simulation"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFault((previous) => !previous)}
                    className={cn(
                      'inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors',
                      fault
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                        : 'border border-border bg-card hover:bg-muted',
                    )}
                  >
                    <Zap className="size-4" aria-hidden="true" />
                    {fault ? 'Reset chamber to set-point' : 'Simulate compressor fault'}
                  </button>
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={storage.power === 'Grid only' ? 'gold' : 'teal'}>
                    <Wifi className="size-3" aria-hidden="true" />
                    {storage.power}
                  </Badge>
                  <Badge tone={spoilage.utilization >= 0.9 ? 'clay' : 'muted'}>
                    {Math.round(spoilage.utilization * 100)}% full · {Math.round(spoilage.headroomTonnes)} t
                    headroom
                  </Badge>
                </div>
                <div className="mt-3">
                  <Meter
                    value={spoilage.utilization * 100}
                    tone={spoilage.utilization >= 0.9 ? 'clay' : 'teal'}
                  />
                  <p className="num mt-2 text-[11px] text-muted-foreground">
                    {storage.usedT.toLocaleString('en-IN')} t used of{' '}
                    {storage.capacityT.toLocaleString('en-IN')} t · ₹{storage.ratePerQtlMonth}/qtl/month
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Last 24 hours</p>
                <h3 className="mt-1.5 text-lg font-semibold">Chamber temperature trace</h3>
              </div>
              <Badge tone={tone}>
                {currentTemp.toFixed(1)}°C now
              </Badge>
            </div>

            <div className="mt-4 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="time"
                    tickLine={false}
                    axisLine={false}
                    interval={2}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                    tickFormatter={(value: number) => `${value}°`}
                    domain={[0, Math.ceil(maxTemp + 3)]}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      fontSize: 12,
                      color: 'var(--popover-foreground)',
                    }}
                    labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
                    formatter={(value) => [`${value ?? '—'}°C`, 'Chamber']}
                  />
                  <ReferenceArea
                    y1={band[0]}
                    y2={band[1]}
                    fill="var(--chart-1)"
                    fillOpacity={0.12}
                    ifOverflow="extendDomain"
                  />
                  <ReferenceLine
                    y={crop.criticalStorageTemp}
                    stroke="var(--chart-3)"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Critical',
                      position: 'insideTopLeft',
                      fill: 'var(--muted-foreground)',
                      fontSize: 10,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="var(--chart-4)"
                    strokeWidth={2.4}
                    dot={false}
                    activeDot={{ r: 4, fill: 'var(--chart-4)' }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Shaded band is the {crop.name.toLowerCase()} set-point ({band[0]}–{band[1]}°C). The
              critical line marks {crop.criticalStorageTemp}°C, where spoilage accelerates sharply.
            </p>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <Card className="p-5 md:p-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <ScoreRing value={spoilage.risk} tone={tone} label="Spoilage risk">
                <div>
                  <BigScore value={spoilage.risk} />
                  <p className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    spoilage risk
                  </p>
                </div>
              </ScoreRing>
              <div className="min-w-0">
                <p className="eyebrow">Predictive spoilage engine</p>
                <h2 className="mt-1.5 text-2xl font-semibold">{spoilage.status}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {spoilage.risk < 25
                    ? 'Conditions are inside the safe band. Keep logging every six hours.'
                    : spoilage.risk < 50
                      ? 'A drift has appeared. Confirm it at the next sensor packet and check the plant.'
                      : 'The lot is losing marketable life now. Act on the corrective step below.'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="muted">
                    Est. marketable life {spoilage.remainingSafeDays} days
                  </Badge>
                  <Badge tone="muted">
                    Shelf model {spoilage.shelfDays}d of {crop.coldShelfDays}d
                  </Badge>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-4 text-xs font-semibold tracking-wide uppercase">
                What drives the risk
              </p>
              <FactorBreakdown factors={spoilage.factors} />
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow">Anomalies &amp; corrective action</p>
                <h3 className="mt-1.5 text-lg font-semibold">
                  {spoilage.anomalies.length
                    ? `${spoilage.anomalies.length} item${spoilage.anomalies.length > 1 ? 's' : ''} to review`
                    : 'Nothing out of band'}
                </h3>
              </div>
            </div>
            <div className="mt-4">
              <AlertList
                alerts={spoilage.anomalies}
                emptyLabel={`Chamber, humidity and duration are all inside the ${crop.name.toLowerCase()} spec.`}
              />
            </div>
            <div className="mt-4">
              <Note tone={tone === 'leaf' ? 'teal' : tone}>
                <strong className="font-semibold">Recommended action:</strong> {spoilage.action}
              </Note>
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Temperature headroom
              </p>
              <p className="num mt-2 text-2xl font-semibold">
                {Math.max(0, crop.criticalStorageTemp - currentTemp).toFixed(1)}°C
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Before the critical line at {crop.criticalStorageTemp}°C
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Time in store
              </p>
              <p className="num mt-2 text-2xl font-semibold">{storage.storedDays} days</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {pct((storage.storedDays / crop.coldShelfDays) * 100)} of cold shelf life
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Humidity gap
              </p>
              <p className="num mt-2 text-2xl font-semibold">
                {currentHum < spoilage.humidityBand[0]
                  ? `${spoilage.humidityBand[0] - currentHum} pts low`
                  : currentHum > spoilage.humidityBand[1]
                    ? `${currentHum - spoilage.humidityBand[1]} pts high`
                    : 'In band'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Target {spoilage.humidityBand[0]}–{spoilage.humidityBand[1]}%
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
