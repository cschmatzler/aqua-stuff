import { describe, expect, it } from 'vitest'
import { formatMetricValue, readingInputSchema } from './readings'

describe('readingInputSchema', () => {
  it('coerces string input from the form into numeric values', () => {
    const parsed = readingInputSchema.parse({
      temperatureC: '25.4',
      ph: '7.2',
      ghDgh: '8',
      khDkh: '5',
      ammoniaPpm: '0',
      nitritePpm: '0',
      nitratePpm: '12.5',
      phosphatePpm: '0.35',
      tdsPpm: '180',
      notes: 'Water change day',
    })

    expect(parsed).toEqual({
      temperatureC: 25.4,
      ph: 7.2,
      ghDgh: 8,
      khDkh: 5,
      ammoniaPpm: 0,
      nitritePpm: 0,
      nitratePpm: 12.5,
      phosphatePpm: 0.35,
      tdsPpm: 180,
      notes: 'Water change day',
    })
  })

  it('accepts decimal commas from localized keyboards', () => {
    const parsed = readingInputSchema.parse({
      temperatureC: '25,4',
      ph: '7,2',
      ghDgh: '8',
      khDkh: '5',
      ammoniaPpm: '0,15',
      nitritePpm: '0',
      nitratePpm: '12,5',
      phosphatePpm: '0,35',
      tdsPpm: '180',
      notes: 'Water change day',
    })

    expect(parsed).toEqual({
      temperatureC: 25.4,
      ph: 7.2,
      ghDgh: 8,
      khDkh: 5,
      ammoniaPpm: 0.15,
      nitritePpm: 0,
      nitratePpm: 12.5,
      phosphatePpm: 0.35,
      tdsPpm: 180,
      notes: 'Water change day',
    })
  })
})

describe('formatMetricValue', () => {
  it('formats units consistently', () => {
    expect(formatMetricValue('temperatureC', 24.5)).toBe('24.5 °C')
    expect(formatMetricValue('ph', 7.2)).toBe('7.2')
    expect(formatMetricValue('phosphatePpm', 0.35)).toBe('0.35 ppm')
    expect(formatMetricValue('tdsPpm', 180)).toBe('180 ppm')
  })
})
