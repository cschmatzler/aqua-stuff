import { z } from 'zod'

function parseFormNumber(value: unknown) {
  if (typeof value === 'string') {
    const normalized = value.trim().replace(',', '.')

    if (normalized === '') {
      return Number.NaN
    }

    return Number(normalized)
  }

  return value
}

function numberField(min: number, max: number) {
  return z.preprocess(parseFormNumber, z.number().min(min).max(max))
}

export const readingInputSchema = z.object({
  temperatureC: numberField(0, 45),
  ph: numberField(0, 14),
  ghDgh: numberField(0, 40),
  khDkh: numberField(0, 40),
  ammoniaPpm: numberField(0, 20),
  nitritePpm: numberField(0, 20),
  nitratePpm: numberField(0, 500),
  phosphatePpm: numberField(0, 20),
  tdsPpm: numberField(0, 5000),
  notes: z.string().trim().max(500).optional().default(''),
})

export const loginInputSchema = z.object({
  password: z.string().trim().min(1),
})

export type ReadingInput = z.infer<typeof readingInputSchema>

export interface Reading {
  id: number
  createdAt: string
  temperatureC: number
  ph: number
  ghDgh: number
  khDkh: number
  ammoniaPpm: number
  nitritePpm: number
  nitratePpm: number
  phosphatePpm: number
  tdsPpm: number
  notes: string | null
}

export const parameterMeta = [
  {
    key: 'temperatureC',
    label: 'Temperature',
    shortLabel: 'Temp',
    unit: '°C',
    color: '#0d9488',
    decimals: 1,
  },
  {
    key: 'ph',
    label: 'pH',
    shortLabel: 'pH',
    unit: '',
    color: '#0891b2',
    decimals: 1,
  },
  {
    key: 'ghDgh',
    label: 'GH',
    shortLabel: 'GH',
    unit: 'dGH',
    color: '#16a34a',
    decimals: 1,
  },
  {
    key: 'khDkh',
    label: 'KH',
    shortLabel: 'KH',
    unit: 'dKH',
    color: '#059669',
    decimals: 1,
  },
  {
    key: 'ammoniaPpm',
    label: 'Ammonia',
    shortLabel: 'NH₃',
    unit: 'ppm',
    color: '#d97706',
    decimals: 2,
  },
  {
    key: 'nitritePpm',
    label: 'Nitrite',
    shortLabel: 'NO₂',
    unit: 'ppm',
    color: '#dc2626',
    decimals: 2,
  },
  {
    key: 'nitratePpm',
    label: 'Nitrate',
    shortLabel: 'NO₃',
    unit: 'ppm',
    color: '#7c3aed',
    decimals: 1,
  },
  {
    key: 'phosphatePpm',
    label: 'Phosphate',
    shortLabel: 'PO₄',
    unit: 'ppm',
    color: '#9333ea',
    decimals: 2,
  },
  {
    key: 'tdsPpm',
    label: 'TDS',
    shortLabel: 'TDS',
    unit: 'ppm',
    color: '#2563eb',
    decimals: 0,
  },
] as const

export type ParameterKey = (typeof parameterMeta)[number]['key']

export function formatMetricValue(
  key: ParameterKey,
  value: number | null | undefined,
) {
  if (value == null) {
    return '—'
  }

  const meta = parameterMeta.find((item) => item.key === key)

  if (!meta) {
    return String(value)
  }

  const formatted = value.toFixed(meta.decimals)
  return meta.unit ? `${formatted} ${meta.unit}` : formatted
}

export function formatReadingTimestamp(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function formatReadingDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}
