import type { AttributeGroup } from '../api/dataset'

export const ATTRIBUTE_GROUPS: { key: AttributeGroup; label: string }[] = [
  { key: 'numerical', label: 'Numerical' },
  { key: 'binary', label: 'Binary' },
  { key: 'nominal', label: 'Nominal' },
  { key: 'ordinal', label: 'Ordinal' },
]
