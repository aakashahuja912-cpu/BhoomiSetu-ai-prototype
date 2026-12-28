export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function clamp01(value: number) {
  return clamp(value, 0, 1)
}

export function roundTo(value: number, step: number) {
  return Math.round(value / step) * step
}

export function inr(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`
}

/** ₹1.42 L / ₹2.6 Cr style compact Indian format */
export function inrCompact(value: number) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '−' : ''
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}k`
  return `${sign}₹${Math.round(abs)}`
}

export function signedInr(value: number) {
  const sign = value < 0 ? '−' : '+'
  return `${sign}₹${Math.abs(Math.round(value)).toLocaleString('en-IN')}`
}

export function num(value: number, digits = 0) {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function signedPct(value: number, digits = 1) {
  const sign = value < 0 ? '−' : '+'
  return `${sign}${Math.abs(value).toFixed(digits)}%`
}

export function pct(value: number, digits = 0) {
  return `${value.toFixed(digits)}%`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${MONTHS[m - 1]} ${y}`
}

export function shortDateNoYear(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${MONTHS[m - 1]}`
}
