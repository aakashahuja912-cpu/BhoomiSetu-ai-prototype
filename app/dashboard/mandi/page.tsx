'use client'

import { motion } from 'framer-motion'
import { ArrowRight, MapPin, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useDashboard } from '@/components/dashboard/context'
import { PageHeader, SeedBadge } from '@/components/dashboard/ui'
import { CountUp, EASE } from '@/components/motion'
import { Badge, Card, Note, RangeField, SelectField } from '@/components/ui/kit'
import { CROPS, CROP_LIST, type CropId, MANDIS, farmerOrigin } from '@/lib/data/up'
import { compareMandis, nearestMandi, priceBand } from '@/lib/engines/market'
import { inr, inrCompact, num, pct } from '@/lib/format'
import { cn } from '@/lib/utils'

export default function MandiPage() {
  const { farmer, crop: farmerCrop, district, qtyQtl } = useDashboard()
  const [cropId, setCropId] = useState<CropId>(farmer.crop)
  const [qty, setQty] = useState(qtyQtl)

  useEffect(() => {
    setCropId(farmer.crop)
    setQty(qtyQtl)
  }, [farmer.id, farmer.crop, qtyQtl])

  const crop = CROPS[cropId]
  const origin = useMemo(() => farmerOrigin(district), [district])

  const options = useMemo(
    () => compareMandis({ origin, cropId, qtyQtl: qty }),
    [origin, cropId, qty],
  )
  const best = options[0]
  const nearest = useMemo(() => nearestMandi(origin), [origin])
  const nearestOption = options.find((option) => option.mandi.id === nearest.mandi.id) ?? options[0]
  const band = useMemo(() => priceBand(cropId), [cropId])
  const richOption = options.find((option) => option.mandi.id === band.rich.id)
  const top = options.slice(0, 6)

  const trend = useMemo(() => {
    const base = best.mandi.prices[cropId]
    const median = band.median
    return Array.from({ length: 12 }, (_, index) => {
      const weeksAgo = 11 - index
      const drift = (crop.priceDriftPerWeek / 100) * weeksAgo
      const noise = Math.sin(index * 1.7) * 0.018 + Math.cos(index * 0.9) * 0.012
      return {
        week: weeksAgo === 0 ? 'Now' : `−${weeksAgo}w`,
        mandi: Math.round(base * (1 - drift + noise)),
        district: Math.round(median * (1 - drift * 0.72 + noise * 0.6)),
      }
    })
  }, [best.mandi.prices, cropId, band.median, crop.priceDriftPerWeek])

  const maxQty = Math.max(600, Math.ceil((qtyQtl * 1.5) / 100) * 100)
  const reasons: string[] = []
  if (best.mandi.id !== nearest.mandi.id) {
    const gap = best.price - nearestOption.price
    reasons.push(
      gap >= 0
        ? `${best.mandi.name} quotes ${inr(gap)}/qtl more than the nearest mandi, ${nearestOption.distanceKm} km away.`
        : `${best.mandi.name} quotes ${inr(Math.abs(gap))}/qtl less than ${nearest.mandi.name}, but its freight bill is far smaller.`,
    )
  } else {
    reasons.push(
      `${best.mandi.name} is both the nearest mandi (${best.distanceKm} km) and the best net payer for ${crop.name.toLowerCase()} today.`,
    )
  }
  reasons.push(
    `Freight for ${best.trips} truck${best.trips > 1 ? 's' : ''} over ${best.distanceKm} km comes to ${inr(best.transportCost)} — ${pct((best.transportCost / best.gross) * 100, 1)} of gross value.`,
  )
  reasons.push(
    `Transit and handling loss is modelled at ${best.lossPct.toFixed(1)}% (${inr(best.lossCost)}) for this ${crop.perishability >= 0.5 ? 'perishable' : 'semi-perishable'} crop.`,
  )
  if (richOption && richOption.mandi.id !== best.mandi.id) {
    reasons.push(
      `${richOption.mandi.name} pays the most per quintal (${inr(richOption.price)}) but ${richOption.distanceKm} km of extra haulage leaves ${inr(Math.max(0, best.net - richOption.net))} less in hand.`,
    )
  }

  const spreadRange = Math.max(1, band.max - band.min)
  const medianPos = ((band.median - band.min) / spreadRange) * 100

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="MandiMitra · मंडी मित्र"
        title="Price is half the story. Net is the whole story."
        description="Compare tracked mandis on what actually reaches the farmer — modal price minus freight and handling loss — and get one explainable selling destination."
      >
        <SelectField
          id="mm-crop"
          label="Crop"
          value={cropId}
          onChange={(value) => setCropId(value as CropId)}
          options={CROP_LIST.map((item) => ({ value: item.id, label: item.name }))}
          className="w-[150px]"
        />
        <SeedBadge />
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-4">
          <p className="eyebrow">Smart selling intelligence</p>
          <motion.h2
            key={`${cropId}-${best.mandi.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mt-1.5 text-[1.6rem] leading-tight font-semibold"
          >
            Sell at {best.mandi.name}
          </motion.h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {best.mandi.town} · {best.distanceKm} km from {farmer.village.split(',')[0]}
          </p>

          <div className="mt-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              Estimated net realisation
            </p>
            <CountUp
              value={best.net}
              format={inr}
              className="mt-1 block text-[2.1rem] leading-none font-semibold tracking-tight"
            />
            <p className="num mt-2 text-xs text-muted-foreground">
              {inr(best.netPerQtl)}/qtl on {num(qty)} qtl
            </p>
          </div>

          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">
                Gross · {num(qty)} qtl × {inr(best.price)}
              </dt>
              <dd className="num font-semibold">{inr(best.gross)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">
                Freight · {best.trips} truck{best.trips > 1 ? 's' : ''}
              </dt>
              <dd className="num font-semibold text-risk-high">−{inr(best.transportCost)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Transit loss · {best.lossPct.toFixed(1)}%</dt>
              <dd className="num font-semibold text-risk-high">−{inr(best.lossCost)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2.5">
              <dt className="font-semibold">Net in hand</dt>
              <dd className="num text-base font-semibold">{inr(best.net)}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-xl border border-border bg-background/60 p-4">
            <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Why this mandi
            </p>
            <ul className="mt-3 space-y-2">
              {reasons.map((reason, index) => (
                <motion.li
                  key={`${cropId}-${reason}`}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05, ease: EASE }}
                  className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground"
                >
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  <span>{reason}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <Link
            href="/dashboard/routes"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Price the route and a cold-store hold
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="overflow-hidden lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 p-5 md:p-6 md:pb-4">
            <div>
              <p className="eyebrow">Mandi price intelligence</p>
              <h3 className="mt-1.5 text-lg font-semibold">Same quintal, ranked by net</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Top six of {MANDIS.length} tracked mandis for {crop.name.toLowerCase()} from{' '}
                {farmer.village.split(',')[0]}.
              </p>
            </div>
            <Badge tone="muted">
              <MapPin className="size-3" aria-hidden="true" />
              {num(qty)} qtl · {crop.name}
            </Badge>
          </div>

          <div className="scroll-slim relative overflow-x-auto px-2 pb-4 md:px-4">
            <table className="w-full min-w-[600px] border-collapse text-sm">
              <caption className="sr-only">
                Mandis ranked by estimated net realisation for {crop.name}
              </caption>
              <thead>
                <tr className="text-left text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                  <th scope="col" className="px-3 py-2 font-semibold">Mandi</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Distance</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Modal price</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Demand</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Trucks</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Net</th>
                </tr>
              </thead>
              <tbody>
                {top.map((option, index) => (
                  <motion.tr
                    key={`${cropId}-${option.mandi.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.045, ease: EASE }}
                    className={cn(
                      'border-t border-border',
                      index === 0 ? 'bg-primary/[0.06]' : 'hover:bg-muted/50',
                    )}
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold',
                            index === 0
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {index + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{option.mandi.name}</span>
                          <span className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                            {option.mandi.town}
                            {option.mandi.id === nearest.mandi.id ? (
                              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold">
                                nearest
                              </span>
                            ) : null}
                            {index === 0 ? (
                              <span className="rounded bg-risk-low/15 px-1.5 py-0.5 text-[10px] font-semibold text-risk-low">
                                recommended
                              </span>
                            ) : null}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground">
                      {option.distanceKm} km
                    </td>
                    <td className="num px-3 py-3 text-right font-semibold">
                      {inr(option.price)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:block">
                          <motion.span
                            className="block h-full rounded-full bg-gold"
                            initial={{ width: 0 }}
                            animate={{ width: `${option.mandi.demand}%` }}
                            transition={{ duration: 0.7, delay: index * 0.045, ease: EASE }}
                          />
                        </span>
                        <span className="num w-6 text-right text-xs text-muted-foreground">
                          {option.mandi.demand}
                        </span>
                      </div>
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground">
                      {option.trips}
                    </td>
                    <td
                      className={cn(
                        'num px-3 py-3 text-right font-semibold',
                        index === 0 && 'text-risk-low',
                      )}
                    >
                      {inr(option.net)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border px-5 py-4 md:px-6">
            <Note tone="muted">
              Modal prices are illustrative seed values for rabi 2026–27, not verified live
              Agmarknet quotes. Demand is a 0–100 buyer-activity index. Net = price × quantity −
              freight − handling and transit loss.
            </Note>
          </div>
        </Card>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Twelve-week modelled trend</p>
              <h3 className="mt-1.5 text-lg font-semibold">
                {crop.name} · {best.mandi.name} against district median
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded bg-chart-2" aria-hidden="true" /> {best.mandi.name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded bg-chart-4" aria-hidden="true" /> District median
              </span>
            </div>
          </div>

          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -6 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="week"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  tickFormatter={(value: number) => `₹${value}`}
                  domain={['auto', 'auto']}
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
                  formatter={(value, name) => [
                    inr(Number(value ?? 0)),
                    name === 'mandi' ? best.mandi.name : 'District median',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="district"
                  stroke="var(--chart-4)"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="mandi"
                  stroke="var(--chart-2)"
                  strokeWidth={2.4}
                  dot={{ r: 2.5, strokeWidth: 0, fill: 'var(--chart-2)' }}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Modelled from the crop’s {crop.priceDriftPerWeek >= 0 ? 'post-harvest firming' : 'post-harvest easing'} of{' '}
            {crop.priceDriftPerWeek >= 0 ? '+' : ''}
            {crop.priceDriftPerWeek}% a week with seeded variation — an illustration of shape, not a
            forecast you should trade on.
          </p>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5 md:p-6">
            <p className="eyebrow">Your lot</p>
            <h3 className="mt-1.5 text-lg font-semibold">Origin and quantity</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {farmer.village.split(',')[0]} · {district.name} · trucks carry 90 qtl each, so the
              next truck is triggered at {Math.ceil(qty / 90) * 90} qtl.
            </p>
            <div className="mt-5">
              <RangeField
                id="mm-qty"
                label="Quantity to sell"
                value={qty}
                min={25}
                max={maxQty}
                step={1}
                onChange={setQty}
                valueLabel={`${num(qty)} qtl`}
                hint={`${Math.ceil(qty / 90)} truck${Math.ceil(qty / 90) > 1 ? 's' : ''} of 90 qtl`}
              />
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Price spread across {MANDIS.length} mandis</p>
              <Badge tone="gold">
                <TrendingUp className="size-3" aria-hidden="true" />
                {band.spreadPct.toFixed(0)}% spread
              </Badge>
            </div>
            <p className="mt-3 text-sm font-semibold">
              {inr(band.min)} <span className="font-normal text-muted-foreground">to</span>{' '}
              {inr(band.max)} <span className="font-normal text-muted-foreground">per quintal</span>
            </p>

            <div className="relative mt-6 mb-7 h-2 rounded-full bg-muted">
              <div
                className="absolute inset-y-0 rounded-full bg-gold/50"
                style={{ left: '0%', width: '100%' }}
                aria-hidden="true"
              />
              <span
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary"
                style={{ left: `${medianPos}%` }}
                aria-hidden="true"
              />
              <span className="num absolute top-4 left-0 text-[10px] text-muted-foreground">
                {inr(band.min)} · {band.cheap.town}
              </span>
              <span className="num absolute top-4 right-0 text-[10px] text-muted-foreground">
                {inr(band.max)} · {band.rich.town}
              </span>
              <span className="num absolute top-4 -translate-x-1/2 text-[10px] font-semibold text-primary" style={{ left: `${medianPos}%` }}>
                median {inr(band.median)}
              </span>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <p className="text-muted-foreground">Cheapest mandi</p>
                <p className="mt-0.5 font-semibold">{band.cheap.name}</p>
                <p className="num text-[11px] text-muted-foreground">{inr(band.min)}/qtl</p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <p className="text-muted-foreground">Richest mandi</p>
                <p className="mt-0.5 font-semibold">{band.rich.name}</p>
                <p className="num text-[11px] text-muted-foreground">{inr(band.max)}/qtl</p>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
              Best net today: {inr(best.net)} at {best.mandi.name} ({inrCompact(best.netPerQtl)}/qtl
              after freight and loss). Spread matters less than the gap after transport — that is the
              number MandiMitra ranks on.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
