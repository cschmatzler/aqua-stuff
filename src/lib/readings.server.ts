import { env } from 'cloudflare:workers'
import type { Reading, ReadingInput } from './readings'

interface ReadingRow {
  id: number
  created_at: string
  temperature_c: number
  ph: number
  gh_dgh: number
  kh_dkh: number
  ammonia_ppm: number
  nitrite_ppm: number
  nitrate_ppm: number
  phosphate_ppm: number
  tds_ppm: number
  notes: string | null
}

function toReading(row: ReadingRow): Reading {
  return {
    id: row.id,
    createdAt: row.created_at,
    temperatureC: row.temperature_c,
    ph: row.ph,
    ghDgh: row.gh_dgh,
    khDkh: row.kh_dkh,
    ammoniaPpm: row.ammonia_ppm,
    nitritePpm: row.nitrite_ppm,
    nitratePpm: row.nitrate_ppm,
    phosphatePpm: row.phosphate_ppm,
    tdsPpm: row.tds_ppm,
    notes: row.notes,
  }
}

export async function listReadings() {
  const result = await env.DB.prepare(
    `
      SELECT
        id,
        created_at,
        temperature_c,
        ph,
        gh_dgh,
        kh_dkh,
        ammonia_ppm,
        nitrite_ppm,
        nitrate_ppm,
        phosphate_ppm,
        tds_ppm,
        notes
      FROM readings
      ORDER BY created_at DESC
    `,
  ).all<ReadingRow>()

  return result.results.map(toReading)
}

export async function insertReading(input: ReadingInput) {
  const result = await env.DB.prepare(
    `
      INSERT INTO readings (
        created_at,
        temperature_c,
        ph,
        gh_dgh,
        kh_dkh,
        ammonia_ppm,
        nitrite_ppm,
        nitrate_ppm,
        phosphate_ppm,
        tds_ppm,
        notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
  )
    .bind(
      new Date().toISOString(),
      input.temperatureC,
      input.ph,
      input.ghDgh,
      input.khDkh,
      input.ammoniaPpm,
      input.nitritePpm,
      input.nitratePpm,
      input.phosphatePpm,
      input.tdsPpm,
      input.notes || null,
    )
    .run()

  return result.success
}
