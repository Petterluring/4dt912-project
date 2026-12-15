import { polygonContains } from 'd3'
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { fetchAttributes, fetchEmbedding, fetchRows, type AttributeGroup, type AttributeTypes, type DatasetRow, type Point } from './api/dataset'
import Histogram from './components/Histogram'
import ComparisonHistogram from './components/ComparisonHistogram'
import { GROUP_COLORS, type ComparisonGroup } from './components/comparison'

const groups: { key: AttributeGroup; label: string }[] = [
  { key: 'numerical', label: 'Numerical' },
  { key: 'binary', label: 'Binary' },
  { key: 'nominal', label: 'Nominal' },
  { key: 'ordinal', label: 'Ordinal' },
]

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function Scatterplot({ points, selectionMode, selectionEnabled, groups, onSelect }: {
  points: Point[]
  selectionMode: 'rectangle' | 'lasso'
  selectionEnabled: boolean
  groups: ComparisonGroup[]
  onSelect: (indices: number[]) => void
}) {
  const [outline, setOutline] = useState<Point[]>([])
  const gesture = useRef<Point[] | null>(null)
  const chart = useMemo(() => {
    const xs = points.map(([x]) => x)
    const ys = points.map(([, y]) => y)
    const bounds = (values: number[]) => {
      const min = Math.min(...values)
      const max = Math.max(...values)
      const padding = (max - min || 1) * 0.06
      return [min - padding, max + padding] as const
    }
    const [minX, maxX] = bounds(xs)
    const [minY, maxY] = bounds(ys)
    const x = (value: number) => 70 + ((value - minX) / (maxX - minX)) * 820
    const y = (value: number) => 460 - ((value - minY) / (maxY - minY)) * 410
    return { minX, maxX, minY, maxY, x, y }
  }, [points])

  function position(event: PointerEvent<SVGSVGElement>): Point {
    const svg = event.currentTarget
    const matrix = svg.getScreenCTM()
    if (!matrix) throw new Error('Unable to determine scatterplot coordinates.')
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return [Math.max(70, Math.min(890, point.x)), Math.max(50, Math.min(460, point.y))]
  }

  function startSelection(event: PointerEvent<SVGSVGElement>) {
    if (!selectionEnabled || event.button !== 0) return
    const point = position(event)
    if (point[0] <= 70 || point[0] >= 890 || point[1] <= 50 || point[1] >= 460) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = [point]
    setOutline([point])
  }

  function moveSelection(event: PointerEvent<SVGSVGElement>) {
    if (!gesture.current) return
    const point = position(event)
    gesture.current = selectionMode === 'rectangle'
      ? [gesture.current[0], point]
      : [...gesture.current, point]
    setOutline(gesture.current)
  }

  function finishSelection(event: PointerEvent<SVGSVGElement>) {
    if (!gesture.current) return
    const current = [...gesture.current, position(event)]
    gesture.current = null
    setOutline([])
    const start = current[0]
    const end = current[current.length - 1]
    if (selectionMode === 'rectangle' && (Math.abs(end[0] - start[0]) < 3 || Math.abs(end[1] - start[1]) < 3)) return
    if (selectionMode === 'lasso' && current.length < 4) return
    const indices = points.flatMap(([x, y], index) => {
      const screenPoint: Point = [chart.x(x), chart.y(y)]
      const inside = selectionMode === 'rectangle'
        ? screenPoint[0] >= Math.min(start[0], end[0]) && screenPoint[0] <= Math.max(start[0], end[0]) &&
          screenPoint[1] >= Math.min(start[1], end[1]) && screenPoint[1] <= Math.max(start[1], end[1])
        : polygonContains(current, screenPoint)
      return inside ? [index] : []
    })
    if (indices.length) onSelect(indices)
  }

  const pointColors = new Map<number, string>()
  groups.forEach((group) => group.indices.forEach((index) => pointColors.set(index, group.color)))
  const ticks = Array.from({ length: 5 }, (_, i) => i / 4)
  return (
    <svg className={`scatterplot ${selectionEnabled ? 'selecting' : ''}`} viewBox="0 0 920 520" role="img" aria-label={`UMAP scatterplot with ${points.length.toLocaleString()} students`}
      onPointerDown={startSelection} onPointerMove={moveSelection} onPointerUp={finishSelection}
      onPointerCancel={() => { gesture.current = null; setOutline([]) }}>
      {ticks.map((tick) => {
        const xValue = chart.minX + (chart.maxX - chart.minX) * tick
        const yValue = chart.minY + (chart.maxY - chart.minY) * tick
        return (
          <g key={tick} className="chart-grid">
            <line x1={chart.x(xValue)} x2={chart.x(xValue)} y1="50" y2="460" />
            <line x1="70" x2="890" y1={chart.y(yValue)} y2={chart.y(yValue)} />
            <text x={chart.x(xValue)} y="482" textAnchor="middle">{xValue.toFixed(1)}</text>
            <text x="55" y={chart.y(yValue) + 4} textAnchor="end">{yValue.toFixed(1)}</text>
          </g>
        )
      })}
      <line className="chart-axis" x1="70" x2="890" y1="460" y2="460" />
      <line className="chart-axis" x1="70" x2="70" y1="50" y2="460" />
      <g className="chart-points" aria-hidden="true">
        {points.map(([x, y], index) => (
          <circle key={index} cx={chart.x(x)} cy={chart.y(y)} r="3" style={pointColors.has(index) ? { fill: pointColors.get(index), fillOpacity: 1 } : undefined}>
            <title>{`Student ${index + 1}: ${x.toFixed(2)}, ${y.toFixed(2)}`}</title>
          </circle>
        ))}
      </g>
      {outline.length > 1 && (selectionMode === 'rectangle'
        ? <rect className="selection-outline" x={Math.min(outline[0][0], outline[1][0])} y={Math.min(outline[0][1], outline[1][1])} width={Math.abs(outline[1][0] - outline[0][0])} height={Math.abs(outline[1][1] - outline[0][1])} />
        : <polygon className="selection-outline" points={outline.map((point) => point.join(',')).join(' ')} />)}
      <text className="axis-label" x="480" y="514" textAnchor="middle">UMAP 1</text>
      <text className="axis-label" transform="translate(15 255) rotate(-90)" textAnchor="middle">UMAP 2</text>
    </svg>
  )
}

function App() {
  const [attributes, setAttributes] = useState<AttributeTypes | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [applied, setApplied] = useState<string[]>([])
  const [points, setPoints] = useState<Point[] | null>(null)
  const [search, setSearch] = useState('')
  const [loadingAttributes, setLoadingAttributes] = useState(true)
  const [loadingEmbedding, setLoadingEmbedding] = useState(false)
  const [attributeError, setAttributeError] = useState('')
  const [embeddingError, setEmbeddingError] = useState('')
  const [retry, setRetry] = useState(0)
  const [rows, setRows] = useState<DatasetRow[] | null>(null)
  const [rowsError, setRowsError] = useState('')
  const [rowsRetry, setRowsRetry] = useState(0)
  const [histogramMode, setHistogramMode] = useState<'global' | 'compare'>('global')
  const [selectionMode, setSelectionMode] = useState<'rectangle' | 'lasso'>('rectangle')
  const [comparisonGroups, setComparisonGroups] = useState<ComparisonGroup[]>([])

  useEffect(() => {
    const controller = new AbortController()
    fetchRows(controller.signal).then((result) => {
      if (!controller.signal.aborted) setRows(result)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setRowsError(message(error))
    })
    return () => controller.abort()
  }, [rowsRetry])

  useEffect(() => {
    const controller = new AbortController()
    async function initialize() {
      setLoadingAttributes(true)
      setAttributeError('')
      setEmbeddingError('')
      try {
        const result = await fetchAttributes(controller.signal)
        if (controller.signal.aborted) return
        const initial = groups.flatMap(({ key }) => result[key])
        setAttributes(result)
        setSelected(initial)
        setLoadingAttributes(false)
        if (initial.length === 0) {
          setEmbeddingError('No attributes are available for dimensionality reduction.')
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setAttributeError(message(error))
          setLoadingAttributes(false)
        }
      }
    }
    void initialize()
    return () => controller.abort()
  }, [retry])

  const allAttributes = attributes ? groups.flatMap(({ key }) => attributes[key]) : []
  const hasChanges = points !== null && (selected.length !== applied.length || selected.some((name) => !applied.includes(name)))

  async function runEmbedding() {
    if (selected.length === 0 || loadingEmbedding) return
    const requested = [...selected]
    setLoadingEmbedding(true)
    setEmbeddingError('')
    try {
      const embedding = await fetchEmbedding(requested)
      setPoints(embedding)
      setApplied(requested)
      setComparisonGroups([])
    } catch (error) {
      setEmbeddingError(message(error))
    } finally {
      setLoadingEmbedding(false)
    }
  }

  function toggleAttribute(name: string) {
    setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])
  }

  function toggleGroup(names: string[]) {
    setSelected((current) => {
      if (names.every((name) => current.includes(name))) {
        return current.filter((name) => !names.includes(name))
      }
      return [...current, ...names.filter((name) => !current.includes(name))]
    })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-icon" aria-hidden="true"><i /><i /><i /><i /></span><span>Student<span className="brand-accent">Scope</span></span></div>
        <span className="topbar-label">STUDENT DROPOUT DATASET</span>
      </header>

      <main className="workspace">
        <div className="page-heading">
          <div><div className="eyebrow"><span /> INTERACTIVE EXPLORATION</div><h1>Explore the student landscape</h1><p>Discover patterns in the data, one projection at a time.</p></div>
          <div className="dataset-badge"><span className="dataset-icon" aria-hidden="true">▦</span><span><strong>Student dropout</strong><small>Dataset explorer</small></span></div>
        </div>

        <div className="layout">
          <aside className="panel sidebar">
            <div className="sidebar-heading"><div><div className="section-kicker">CONFIGURATION</div><h2>Attributes</h2></div><span className="settings-icon" aria-hidden="true">☷</span></div>
            <p className="sidebar-description">Choose which attributes shape the projection.</p>
            {attributeError ? (
              <div className="error-box" role="alert">{attributeError}<button className="text-button" onClick={() => setRetry((value) => value + 1)}>Try again</button></div>
            ) : loadingAttributes ? <p className="muted-status">Loading attributes...</p> : (
              <>
                <div className="selection-summary"><span><strong>{selected.length}</strong> included</span><span className="summary-divider" /><span><strong>{allAttributes.length - selected.length}</strong> excluded</span></div>
                <div className="search-wrap"><span aria-hidden="true">⌕</span><input aria-label="Search attributes" type="search" placeholder="Search attributes..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
                <div className="list-toolbar"><span>ATTRIBUTES <span className="total-count">{allAttributes.length}</span></span><div><button className="text-button" onClick={() => setSelected(allAttributes)}>Select all</button><span className="toolbar-divider">/</span><button className="text-button" onClick={() => setSelected([])}>Clear</button></div></div>
                <div className="attribute-list">
                  {groups.map(({ key, label }) => {
                    const groupAttributes = attributes?.[key] ?? []
                    const visible = groupAttributes.filter((name) => name.toLowerCase().includes(search.toLowerCase()))
                    if (!visible.length) return null
                    const allIncluded = groupAttributes.every((name) => selected.includes(name))
                    const someIncluded = groupAttributes.some((name) => selected.includes(name))
                    return <section className="attribute-group" key={key}>
                      <div className="group-heading"><h3>{label} <span>{groupAttributes.length}</span></h3><label className="group-toggle"><span className={`attribute-state ${allIncluded ? 'included' : someIncluded ? 'mixed' : ''}`}>{allIncluded ? 'All included' : someIncluded ? 'Mixed' : 'All excluded'}</span><span className="switch"><input type="checkbox" checked={allIncluded} ref={(input) => { if (input) input.indeterminate = someIncluded && !allIncluded }} onChange={() => toggleGroup(groupAttributes)} aria-label={`Include all ${label.toLowerCase()} attributes`} /><span className="switch-track" /></span></label></div>
                      {visible.map((name) => (
                        <label className="attribute-row" key={name}><span className="attribute-name">{name}</span><span className={`attribute-state ${selected.includes(name) ? 'included' : ''}`}>{selected.includes(name) ? 'Included' : 'Excluded'}</span><span className="switch"><input type="checkbox" checked={selected.includes(name)} onChange={() => toggleAttribute(name)} aria-label={`Include ${name}`} /><span className="switch-track" /></span></label>
                      ))}
                    </section>
                  })}
                  {!allAttributes.some((name) => name.toLowerCase().includes(search.toLowerCase())) && <p className="muted-status">No matching attributes.</p>}
                </div>
                <div className="sidebar-footer">
                  <button className="run-button" disabled={selected.length === 0 || loadingEmbedding} onClick={() => void runEmbedding()}><span aria-hidden="true">✦</span> {loadingEmbedding ? 'Running projection...' : 'Run projection'} <span className="button-arrow" aria-hidden="true">→</span></button>
                  <p>{selected.length === 0 ? 'Select at least one attribute to run.' : 'Changes apply when you run a new projection.'}</p>
                </div>
              </>
            )}
          </aside>

          <section className="panel visualization" aria-labelledby="visualization-title">
            <div className="viz-header"><div><div className="section-kicker">DIMENSIONALITY REDUCTION</div><h2 id="visualization-title">Student landscape <span className="method-tag">UMAP</span></h2><p>Each point represents a student in the dataset.</p></div><div className="viz-count"><span className="live-dot" /> {points ? `${points.length.toLocaleString()} students` : 'Awaiting projection'}</div></div>
            {histogramMode === 'compare' && points && (
              <div className="selection-toolbar">
                <label>Selection tool <select value={selectionMode} onChange={(event) => setSelectionMode(event.target.value as 'rectangle' | 'lasso')}><option value="rectangle">Rectangle</option><option value="lasso">Lasso</option></select></label>
                <span>{comparisonGroups.length === 4 ? 'Maximum of 4 groups selected.' : `Drag on the plot to select a group (${comparisonGroups.length}/4).`}</span>
                <button className="clear-selection" onClick={() => setComparisonGroups([])} disabled={!comparisonGroups.length}>Clear selections</button>
              </div>
            )}
            <div className="plot-area" aria-busy={loadingEmbedding}>
              {points ? <Scatterplot points={points} selectionMode={selectionMode} selectionEnabled={histogramMode === 'compare' && !!rows && rows.length === points.length && comparisonGroups.length < 4 && !loadingEmbedding} groups={histogramMode === 'compare' ? comparisonGroups : []} onSelect={(indices) => setComparisonGroups((current) => current.length < 4 ? [...current, { indices, color: GROUP_COLORS[current.length] }] : current)} /> : !loadingEmbedding && <div className="plot-empty"><span className="empty-icon">✧</span><strong>Your projection will appear here</strong><span>Select attributes and run the projection to explore the data.</span></div>}
              {loadingEmbedding && <div className="plot-overlay" role="status"><span className="spinner" aria-hidden="true" /><strong>{points ? 'Updating projection' : 'Creating your projection'}</strong><span>This may take a moment.</span></div>}
            </div>
            {embeddingError && <div className="chart-error" role="alert">{embeddingError}</div>}
            {histogramMode === 'compare' && points && rows && rows.length !== points.length && <div className="chart-error" role="alert">Cannot select groups: the projection and dataset have different numbers of rows. Run the projection again.</div>}
            {hasChanges && <div className="chart-notice">Your attribute selection has changed. Run the projection to update the chart.</div>}
            <div className="viz-footer"><span><span className="legend-dot" /> Student</span><span>{points ? `Projection based on ${applied.length} attributes` : 'Select attributes to get started'}</span></div>
          </section>
        </div>
        {points && <section className="panel histogram" aria-labelledby="histogram-title">
          <div className="viz-header">
            <div><div className="section-kicker">DATA DISTRIBUTION</div><h2 id="histogram-title">Attribute distribution</h2><p>{histogramMode === 'global' ? 'Explore numerical attributes across the full dataset.' : 'Compare numerical attributes across selected groups.'}</p></div>
            <label className="mode-control">Histogram mode <select value={histogramMode} onChange={(event) => setHistogramMode(event.target.value as 'global' | 'compare')}><option value="global">Global</option><option value="compare">Compare</option></select></label>
          </div>
          {rowsError ? (
            <div className="chart-error" role="alert">{rowsError} <button className="text-button" onClick={() => { setRowsError(''); setRowsRetry((value) => value + 1) }}>Try again</button></div>
          ) : attributeError ? (
            <p className="muted-status">Attribute metadata could not be loaded. Retry using the attributes panel.</p>
          ) : !rows || !attributes ? (
            <p className="muted-status" role="status">Loading dataset...</p>
          ) : histogramMode === 'global' ? <Histogram attributes={attributes.numerical} rows={rows} /> : <ComparisonHistogram attributes={attributes.numerical} rows={rows} groups={comparisonGroups} />}
        </section>}
        <footer className="page-footer"><span>STUDENTSCOPE <span> / </span> DATA EXPLORER</span><span>Explore the story behind the data.</span></footer>
      </main>
    </div>
  )
}

export default App
