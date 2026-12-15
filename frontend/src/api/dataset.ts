export type AttributeGroup = 'binary' | 'nominal' | 'numerical' | 'ordinal'
export type AttributeTypes = Record<AttributeGroup, string[]>
export type Point = [number, number]
export type DatasetRow = Record<string, unknown>

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(path, init)
  if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText}).`)
  }
  return response.json()
}

export async function fetchAttributes(signal?: AbortSignal): Promise<AttributeTypes> {
  const data = await request('/api/dataset/attributes-by-type', { signal })
  if (typeof data !== 'object' || data === null) throw new Error('Invalid attribute response from the server.')
  const result = data as Record<string, unknown>
  const groups: AttributeGroup[] = ['binary', 'nominal', 'numerical', 'ordinal']
  if (!groups.every((key) => Array.isArray(result[key]) && result[key].every((item: unknown) => typeof item === 'string'))) {
    throw new Error('Invalid attribute response from the server.')
  }
  return result as AttributeTypes
}

export async function fetchRows(signal?: AbortSignal): Promise<DatasetRow[]> {
  const data = await request('/api/dataset/fetch-rows', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
    signal,
  })
  if (typeof data !== 'object' || data === null || !('data' in data) || !Array.isArray(data.data) ||
      !data.data.every((row: unknown) => typeof row === 'object' && row !== null && !Array.isArray(row))) {
    throw new Error('Invalid dataset response from the server.')
  }
  return data.data as DatasetRow[]
}

export async function fetchEmbedding(attributes: string[], signal?: AbortSignal): Promise<Point[]> {
  const data = await request('/api/dataset/compute/dimensionality_reduction', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attributes }),
    signal,
  })
  if (typeof data !== 'object' || data === null || !('umap_embedding' in data) || !Array.isArray(data.umap_embedding) ||
      data.umap_embedding.length === 0 || !data.umap_embedding.every((point: unknown) =>
        Array.isArray(point) && point.length === 2 && point.every((value: unknown) => typeof value === 'number' && Number.isFinite(value)))) {
    throw new Error('The server did not return a valid two-dimensional UMAP embedding.')
  }
  return data.umap_embedding as Point[]
}
