import { interpolateRainbow, quantize, schemeTableau10 } from 'd3'
import type { DatasetRow } from '../api/dataset'
import type { ComparisonGroup } from './comparison'

export type ColorCategory = { value: string; color: string; count: number }
export type ColorEncodingResult = { categories: ColorCategory[]; colors: string[]; groups: ComparisonGroup[] }

const MISSING = 'Missing'
const MISSING_COLOR = '#9aa8ad'

export function buildColorEncoding(rows: DatasetRow[], attribute: string): ColorEncodingResult {
  const labels = rows.map((row) => {
    const value = row[attribute]
    return value === null || value === undefined || value === '' ? MISSING : String(value)
  })
  const counts = new Map<string, number>()
  labels.forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1))
  const values = [...counts.keys()].filter((value) => value !== MISSING).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const palette = values.length <= schemeTableau10.length ? [...schemeTableau10] : quantize(interpolateRainbow, values.length)
  const colorOf = new Map(values.map((value, index) => [value, palette[index]]))
  if (counts.has(MISSING)) { values.push(MISSING); colorOf.set(MISSING, MISSING_COLOR) }
  return {
    categories: values.map((value) => ({ value, color: colorOf.get(value)!, count: counts.get(value)! })),
    colors: labels.map((label) => colorOf.get(label)!),
    groups: values.map((value) => ({
      label: value,
      color: colorOf.get(value)!,
      indices: labels.flatMap((label, index) => label === value ? [index] : []),
    })),
  }
}
