import type { Bin } from 'd3'

export type YAxisMode = 'count' | 'density'

export const Y_AXIS_OPTIONS: { value: YAxisMode; label: string }[] = [
  { value: 'count', label: 'Count' },
  { value: 'density', label: 'Density' },
]

export const yAxisLabel = (mode: YAxisMode) => mode === 'count' ? 'Students' : 'Density'

// Density is normalised per series so groups of different sizes are comparable.
export function binValue(item: Bin<number, number>, total: number, mode: YAxisMode) {
  if (mode === 'count') return item.length
  const width = (item.x1 ?? 0) - (item.x0 ?? 0)
  return total && width ? item.length / (total * width) : 0
}

export function formatTick(value: number, mode: YAxisMode) {
  return mode === 'count' ? value.toLocaleString() : value.toLocaleString(undefined, { maximumSignificantDigits: 2 })
}
