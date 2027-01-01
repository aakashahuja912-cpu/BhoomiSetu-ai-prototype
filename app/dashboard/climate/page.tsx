'use client'

import {
  CalendarClock,
  CloudFog,
  CloudRain,
  Droplets,
  Sprout,
  ThermometerSun,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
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
  StatTile,
} from '@/components/dashboard/ui'
import { Badge, Card, Note, SelectField, riskTone } from '@/components/ui/kit'
import { CROPS, CROP_LIST, INDIA_CLIMATE_DISTRICTS, DISTRICT_BY_ID, type CropId, getForecast } from '@/lib/data/up'
import { assessClimate } from '@/lib/engines/climate'

type LiveForecastDay = {
  day: string
  date: string
  tmax: number
  tmin: number
  rain: number
  humidity: number
  condition: string
  weatherCode: number
  precipitationProbabilityPct: number
  windMaxKmh: number
  gustMaxKmh: number
}

type LiveWeatherResponse = {
  districtId: string
  districtName: string
  provider: string
  current: {
    time: string
    temperatureC: number
    humidityPct: number
    precipitationMm: number
    weatherCode: number
    condition: string
    windKmh: number
  }
  daily: LiveForecastDay[]
}

async function fetchLiveWeather(url: string): Promise<LiveWeatherResponse> {
  const response = await fetch(url)
  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? 'Live weather could not be loaded.')
  }
  return body as LiveWeatherResponse
}

export default function ClimatePage() {
  const { farmer } = useDashboard()
  const [districtId, setDistrictId] = useState(farmer.districtId)
  const [cropId, setCropId] = useState<CropId>(farmer.crop)
  const [stageId, setStageId] = useState(CROPS[farmer.crop].defaultStage)

  useEffect(() => {
    setDistrictId(farmer.districtId)
    setCropId(farmer.crop)
    setStageId(CROPS[farmer.crop].defaultStage)
  }, [farmer.id, farmer.districtId, farmer.crop])

  const { data: liveWeather, error: weatherError } = useSWR<LiveWeatherResponse>(
    `/api/weather/${districtId}`,
    fetchLiveWeather,
    { refreshInterval: 900_000, revalidateOnFocus: true, shouldRetryOnError: true, errorRetryCount: 2 },
  )

  const district = DISTRICT_BY_ID[districtId]
  const crop = CROPS[cropId]
  const fallbackForecast = useMemo(() => getForecast(districtId), [districtId])
  const forecast = liveWeather?.daily ?? fallbackForecast
  const riskDistrict = useMemo(() => {
    if (!liveWeather) return district
    const today = liveWeather.daily[0]
    return {
      ...district,
      weather: {
        ...district.weather,
        tmax: today.tmax,
        tmin: today.tmin,
        humidity: liveWeather.current.humidityPct,
        condition: liveWeather.current.condition,
        foggy: liveWeather.current.weatherCode === 45 || liveWeather.current.weatherCode === 48,
      },
      rainSeries: liveWeather.daily.map((day) => day.rain),
    }
  }, [district, liveWeather])
  const assessment = useMemo(
    () => assessClimate(riskDistrict, crop, stageId, forecast),
    [riskDistrict, crop, stageId, forecast],
  )
  const rain = forecast.reduce((total, day) => total + day.rain, 0)
  const w = riskDistrict.weather
  const currentTemperature = liveWeather?.current.temperatureC ?? Math.round((w.tmax + w.tmin) / 2)
  const currentHumidity = liveWeather?.current.humidityPct ?? w.humidity
  const rainfallToday = forecast[0]?.rain ?? 0
  const peakRain = forecast.reduce((peak, day) => Math.max(peak, day.rain), 0)
  const maximumGust = liveWeather?.daily.reduce((peak, day) => Math.max(peak, day.gustMaxKmh), 0) ?? 0
  const thunderstormDetected = Boolean(
    liveWeather &&
      (liveWeather.current.weatherCode >= 95 || liveWeather.daily.some((day) => day.weatherCode >= 95)),
  )
  const heavyRainDetected = Boolean(
    liveWeather &&
      liveWeather.daily.some((day) => day.weatherCode === 65 || day.weatherCode === 82 || day.rain >= 25),
  )
  const stormOutlook = !liveWeather
    ? weatherError
      ? 'Unavailable'
      : 'Loading'
    : thunderstormDetected
      ? 'Thunderstorm signal'
      : heavyRainDetected
        ? 'Heavy rain signal'
        : maximumGust >= 60
          ? 'Strong gusts'
          : 'No severe signal'
  const stormHint = liveWeather
    ? `7-day peak precipitation ${peakRain} mm · gusts ${maximumGust} km/h`
    : weatherError
      ? 'Live weather could not be reached'
      : 'Waiting for the live forecast'
  const weatherStatus = liveWeather
    ? 'Live weather · Open-Meteo'
    : weatherError
      ? 'Sample estimates · live feed unavailable'
      : 'Fetching live weather…'
  const observedTime = liveWeather
    ? new Date(liveWeather.current.time).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      })
    : null
  const tone = riskTone(assessment.score)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ClimateGuard · जलवायु रक्षक"
        title="The forecast, read as risk for this crop."
        description="Live current conditions and a seven-day forecast for locations across India. The crop-stage risk score is a prototype estimate—not an official agricultural warning."
      >
        <div className="flex basis-full flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <Badge tone={liveWeather ? 'leaf' : weatherError ? 'clay' : 'gold'}>{weatherStatus}</Badge>
          <span>
            {observedTime ? `Observed ${observedTime} IST · ` : ''}
            Weather data by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              Open-Meteo
            </a>{' '}
            · CC BY 4.0
          </span>
        </div>
        <SelectField
          id="cg-district"
          label="City / district"
          value={districtId}
          onChange={setDistrictId}
          options={INDIA_CLIMATE_DISTRICTS.map((d) => ({ value: d.id, label: `${d.name} · ${d.state ?? 'Uttar Pradesh'}` }))}
          className="w-[170px]"
        />
        <SelectField
          id="cg-crop"
          label="Crop"
          value={cropId}
          onChange={(value) => {
            const next = value as CropId
            setCropId(next)
            setStageId(CROPS[next].defaultStage)
          }}
          options={CROP_LIST.map((c) => ({ value: c.id, label: c.name }))}
          className="w-[140px]"
        />
        <SelectField
          id="cg-stage"
          label="Growth stage"
          value={stageId}
          onChange={setStageId}
          options={crop.stages.map((s) => ({ value: s.id, label: s.label }))}
          className="w-[200px]"
        />
      </PageHeader>

      {weatherError ? (
        <Note tone="gold" icon={CloudFog}>
          Live data could not be loaded for {district.name}. The page is showing clearly labeled
          sample estimates until the weather service responds. {weatherError.message}
        </Note>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5 md:p-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <ScoreRing value={assessment.score} tone={tone} label="Climate risk score">
                <div>
                  <BigScore value={assessment.score} />
                  <p className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    risk score
                  </p>
                </div>
              </ScoreRing>
              <div className="min-w-0">
                <p className="eyebrow">Agricultural climate risk</p>
                <h2 className="mt-1.5 text-2xl font-semibold">{assessment.level} risk</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {assessment.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone={tone}>0 = calm · 100 = severe</Badge>
                  <Badge tone="muted">{assessment.stageLabel}</Badge>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-4 text-xs font-semibold tracking-wide uppercase">
                What makes up the score
              </p>
              <FactorBreakdown factors={assessment.factors} />
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow">Signals</p>
                <h3 className="mt-1.5 text-lg font-semibold">Weather alerts</h3>
              </div>
              <Badge tone={assessment.alerts.length ? 'gold' : 'leaf'}>
                {assessment.alerts.length} active
              </Badge>
            </div>
            <div className="mt-4">
              <AlertList
                alerts={assessment.alerts}
                emptyLabel={`No weather alerts for ${crop.name.toLowerCase()} in ${district.name} right now.`}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
            <StatTile
              label="Current temperature"
              value={`${currentTemperature}°C`}
              hint={`High ${w.tmax}° · low ${w.tmin}°`}
              tone="clay"
              icon={ThermometerSun}
            />
            <StatTile
              label="Humidity now"
              value={`${currentHumidity}%`}
              hint={liveWeather?.current.condition ?? `Crop comfort ${crop.humidity[0]}–${crop.humidity[1]}%`}
              tone="teal"
              icon={Droplets}
            />
            <StatTile
              label="Precipitation · today"
              value={`${rainfallToday.toFixed(1)} mm`}
              hint={`7-day total ${rain.toFixed(1)} mm`}
              tone="leaf"
              icon={CloudRain}
            />
            <StatTile
              label="Severe weather"
              value={stormOutlook}
              hint={stormHint}
              tone={
                !liveWeather
                  ? 'muted'
                  : thunderstormDetected || heavyRainDetected
                    ? 'clay'
                  : maximumGust >= 60
                    ? 'gold'
                    : weatherError
                      ? 'muted'
                      : 'leaf'
              }
              icon={CloudFog}
            />
            <StatTile
              label="Dry window"
              value={assessment.harvest.window ?? 'None'}
              hint="Next two dry days"
              tone="gold"
              icon={CalendarClock}
            />
          </div>

          <Card className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Seven-day outlook</p>
                <h3 className="mt-1.5 text-lg font-semibold">
                  {district.name} · temperature and rain
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded bg-chart-3" aria-hidden="true" /> Max °C
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded bg-chart-4" aria-hidden="true" /> Min °C
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-chart-2/60" aria-hidden="true" /> Precipitation mm
                </span>
              </div>
            </div>

            <div className="mt-4 h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecast} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  />
                  <YAxis
                    yAxisId="temp"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                    tickFormatter={(value: number) => `${value}°`}
                    domain={[0, 32]}
                  />
                  <YAxis
                    yAxisId="rain"
                    orientation="right"
                    hide
                    domain={[0, 32]}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
                    contentStyle={{
                      background: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      fontSize: 12,
                      color: 'var(--popover-foreground)',
                    }}
                    labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
                    formatter={(value, name) => {
                      const unit = name === 'Precipitation' ? ' mm' : '°C'
                      return [`${value ?? '—'}${unit}`, String(name)]
                    }}
                  />
                  <Bar
                    yAxisId="rain"
                    dataKey="rain"
                    name="Precipitation"
                    fill="var(--chart-2)"
                    fillOpacity={0.55}
                    radius={[4, 4, 0, 0]}
                    barSize={16}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="temp"
                    type="monotone"
                    dataKey="tmax"
                    name="Max"
                    stroke="var(--chart-3)"
                    strokeWidth={2.2}
                    dot={{ r: 2.5, strokeWidth: 0, fill: 'var(--chart-3)' }}
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="temp"
                    type="monotone"
                    dataKey="tmin"
                    name="Min"
                    stroke="var(--chart-4)"
                    strokeWidth={2.2}
                    dot={{ r: 2.5, strokeWidth: 0, fill: 'var(--chart-4)' }}
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {liveWeather ? (
                <>
                  Seven-day model forecast for {district.name} from{' '}
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2"
                  >
                    Open-Meteo
                  </a>{' '}
                  · CC BY 4.0. Forecasts are model guidance, not an official IMD warning.
                </>
              ) : (
                'Sample forecast shown while live weather is unavailable. Values are illustrative.'
              )}
            </p>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl border border-teal/25 bg-teal/10 text-teal">
                  <Droplets className="size-4" aria-hidden="true" />
                </span>
                <p className="eyebrow">Irrigation advisory</p>
              </div>
              <h3 className="mt-3 text-base font-semibold">{assessment.irrigation.headline}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {assessment.irrigation.detail}
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl border border-risk-mid/30 bg-risk-mid/12 text-risk-mid">
                  <Sprout className="size-4" aria-hidden="true" />
                </span>
                <p className="eyebrow">Harvest window</p>
              </div>
              <h3 className="mt-3 text-base font-semibold">{assessment.harvest.headline}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {assessment.harvest.detail}
              </p>
            </Card>
          </div>

          <Note tone="gold" icon={CloudFog}>
            <strong className="font-semibold">How to read this:</strong> the score measures exposure,
            not certain loss. A high score on a tolerant stage is a watch item; the same score on a
            harvest-ready crop is a decision. {crop.name} at {assessment.stageLabel.toLowerCase()}{' '}
            carries a stage exposure of{' '}
            {Math.round(
              (crop.stages.find((s) => s.label === assessment.stageLabel)?.sensitivity ?? 0) * 100,
            )}
            %.
          </Note>
        </div>
      </div>
    </div>
  )
}
