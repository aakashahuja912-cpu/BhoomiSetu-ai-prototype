import { NextResponse } from 'next/server'

import { DISTRICT_BY_ID } from '@/lib/data/up'

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Freezing fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  56: 'Freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light rain showers',
  81: 'Rain showers',
  82: 'Heavy rain showers',
  85: 'Light snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
}

type OpenMeteoResponse = {
  current?: Record<string, unknown>
  daily?: Record<string, unknown>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function finiteNumber(record: Record<string, unknown>, key: string): number | null {
  const value = record[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function numberSeries(record: Record<string, unknown>, key: string): number[] | null {
  const value = record[key]
  if (!Array.isArray(value) || value.length < 7) return null
  if (!value.every((item) => typeof item === 'number' && Number.isFinite(item))) return null
  return value as number[]
}

function dateSeries(record: Record<string, unknown>, key: string): string[] | null {
  const value = record[key]
  if (!Array.isArray(value) || value.length < 7) return null
  if (!value.every((item) => typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item))) return null
  return value as string[]
}

function conditionFor(code: number): string {
  return WEATHER_CODE_LABELS[code] ?? 'Conditions unavailable'
}

function serviceUnavailable() {
  return NextResponse.json(
    { error: 'Live weather is temporarily unavailable. Please try again shortly.' },
    { status: 502 },
  )
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ districtId: string }> },
) {
  const { districtId } = await params
  const district = DISTRICT_BY_ID[districtId]
  if (!district) {
    return NextResponse.json({ error: 'Weather location not found.' }, { status: 404 })
  }

  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(district.lat))
  url.searchParams.set('longitude', String(district.lng))
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
  )
  url.searchParams.set(
    'daily',
    'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code,wind_speed_10m_max,wind_gusts_10m_max',
  )
  url.searchParams.set('timezone', 'Asia/Kolkata')
  url.searchParams.set('forecast_days', '7')

  try {
    const response = await fetch(url, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) return serviceUnavailable()

    const payload: unknown = await response.json()
    if (!isRecord(payload) || !isRecord(payload.current) || !isRecord(payload.daily)) {
      return serviceUnavailable()
    }

    const currentRecord = payload.current
    const dailyRecord = payload.daily
    const currentValues = {
      time: currentRecord.time,
      temperatureC: finiteNumber(currentRecord, 'temperature_2m'),
      humidityPct: finiteNumber(currentRecord, 'relative_humidity_2m'),
      precipitationMm: finiteNumber(currentRecord, 'precipitation'),
      weatherCode: finiteNumber(currentRecord, 'weather_code'),
      windKmh: finiteNumber(currentRecord, 'wind_speed_10m'),
    }

    const dates = dateSeries(dailyRecord, 'time')
    const tmax = numberSeries(dailyRecord, 'temperature_2m_max')
    const tmin = numberSeries(dailyRecord, 'temperature_2m_min')
    const precipitation = numberSeries(dailyRecord, 'precipitation_sum')
    const precipitationProbability = numberSeries(dailyRecord, 'precipitation_probability_max')
    const weatherCodes = numberSeries(dailyRecord, 'weather_code')
    const windMax = numberSeries(dailyRecord, 'wind_speed_10m_max')
    const gustMax = numberSeries(dailyRecord, 'wind_gusts_10m_max')

    if (
      typeof currentValues.time !== 'string' ||
      !Number.isFinite(Date.parse(currentValues.time)) ||
      currentValues.temperatureC === null ||
      currentValues.humidityPct === null ||
      currentValues.precipitationMm === null ||
      currentValues.weatherCode === null ||
      currentValues.windKmh === null ||
      !dates ||
      !tmax ||
      !tmin ||
      !precipitation ||
      !precipitationProbability ||
      !weatherCodes ||
      !windMax ||
      !gustMax
    ) {
      return serviceUnavailable()
    }

    const currentCode = currentValues.weatherCode
    const daily = dates.map((date, index) => {
      const dateAtNoon = new Date(`${date}T12:00:00+05:30`)
      return {
        day: dateAtNoon.toLocaleDateString('en-IN', {
          weekday: 'short',
          timeZone: 'Asia/Kolkata',
        }),
        date: dateAtNoon.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          timeZone: 'Asia/Kolkata',
        }),
        tmax: tmax[index],
        tmin: tmin[index],
        rain: precipitation[index],
        humidity: currentValues.humidityPct,
        condition: conditionFor(weatherCodes[index]),
        weatherCode: weatherCodes[index],
        precipitationProbabilityPct: precipitationProbability[index],
        windMaxKmh: windMax[index],
        gustMaxKmh: gustMax[index],
      }
    })

    return NextResponse.json({
      districtId,
      districtName: district.name,
      provider: 'Open-Meteo',
      current: {
        time: currentValues.time,
        temperatureC: currentValues.temperatureC,
        humidityPct: currentValues.humidityPct,
        precipitationMm: currentValues.precipitationMm,
        weatherCode: currentCode,
        condition: conditionFor(currentCode),
        windKmh: currentValues.windKmh,
      },
      daily,
    })
  } catch {
    return serviceUnavailable()
  }
}
