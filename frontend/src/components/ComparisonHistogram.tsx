import { bin, extent, max, mean, scaleLinear } from 'd3'
import { useMemo, useState } from 'react'
import type { DatasetRow } from '../api/dataset'
import type { ComparisonGroup } from './comparison'
import ToggleGroup from './ToggleGroup'
import { binValue, formatTick, Y_AXIS_OPTIONS, yAxisLabel, type YAxisMode } from './yAxis'

type Props = {
  attributes: string[]
  rows: DatasetRow[]
  groups: ComparisonGroup[]
  colorGroups?: ComparisonGroup[]
  colorAttribute?: string | null
}

type Source = 'selection' | 'color'

const SOURCE_OPTIONS: { value: Source; label: string }[] = [
  { value: 'selection', label: 'Selected groups' },
  { value: 'color', label: 'Color encoding' },
]

const groupName = (group: { label?: string; index: number }) => group.label ?? `Group ${group.index + 1}`

type Layout = 'overlay' | 'juxtaposed'

const LAYOUT_OPTIONS: { value: Layout; label: string }[] = [
  { value: 'overlay', label: 'Overlaying' },
  { value: 'juxtaposed', label: 'Juxtaposed' },
]

export default function ComparisonHistogram({ attributes, rows, groups: selectionGroups, colorGroups, colorAttribute }: Props) {
  const [chosenSource, setChosenSource] = useState<Source>('selection')
  const source: Source = colorGroups ? chosenSource : 'selection'
  const groups = source === 'color' && colorGroups ? colorGroups : selectionGroups
  const [selected, setSelected] = useState('')
  const [yMode, setYMode] = useState<YAxisMode>('count')
  const [hidden, setHidden] = useState<Set<number>>(new Set())
  const [expanded, setExpanded] = useState<number | null>(null)
  const [previousCount, setPreviousCount] = useState(groups.length)
  const resetKey = `${source}|${source === 'color' ? colorAttribute : ''}`
  const [previousKey, setPreviousKey] = useState(resetKey)
  if (groups.length !== previousCount || resetKey !== previousKey) {
    setPreviousCount(groups.length)
    setPreviousKey(resetKey)
    if (groups.length < previousCount || resetKey !== previousKey) { setHidden(new Set()); setExpanded(null) }
  }
  const [layout, setLayout] = useState<Layout>('overlay')
  const attribute = attributes.includes(selected) ? selected : attributes[0]
  const chart = useMemo(() => {
    const series = groups.map((group, index) => {
      const values = group.indices.map((rowIndex) => rows[rowIndex]?.[attribute]).filter(
        (value): value is number => typeof value === 'number' && Number.isFinite(value),
      )
      const average = mean(values)
      const deviation = average === undefined ? undefined : Math.sqrt(mean(values, (value) => (value - average) ** 2)!)
      return { ...group, index, values, average, deviation }
    })
    const values = series.filter((group) => !hidden.has(group.index)).flatMap((group) => group.values)
    if (!values.length) return { series, plot: null }
    const [minimum, maximum] = extent(values)
    if (minimum === undefined || maximum === undefined) return { series, plot: null }
    const padding = minimum === maximum ? Math.abs(minimum) * 0.05 || 0.5 : 0
    const x = scaleLinear().domain([minimum - padding, maximum + padding]).nice().range([70, 890])
    const domain: [number, number] = [x.domain()[0], x.domain()[1]]
    const makeBins = bin().domain(domain).thresholds(x.ticks(12))
    const plottedSeries = series.filter((group) => !hidden.has(group.index)).map((group) => ({ ...group, bins: makeBins(group.values) }))
    const y = scaleLinear().domain([0, max(plottedSeries, (group) => max(group.bins, (item) => binValue(item, group.values.length, yMode)) ?? 0) || 1]).nice().range([260, 20])
    return { series, plot: { x, y, series: plottedSeries } }
  }, [attribute, groups, rows, yMode, hidden])

  if (!attributes.length) return <p className="muted-status">No numerical attributes are available.</p>

  function toggleGroup(index: number) {
    setHidden((current) => {
      const next = new Set(current)
      if (!next.delete(index)) next.add(index)
      return next
    })
  }

  const format = (value: number | undefined) => value === undefined ? '—' : value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  const plot = chart.plot
  function renderPlot(series: NonNullable<typeof plot>['series'], label: string) {
    if (!plot) return null
    return (
      <svg className="histogram-chart comparison-chart" viewBox="0 0 920 320" role="img" aria-label={`${label} histogram of ${attribute}`}>
        {plot.y.ticks(5).filter((tick) => yMode === 'density' || Number.isInteger(tick)).map((tick) => (
          <g key={tick} className="chart-grid">
            <line x1="70" x2="890" y1={plot.y(tick)} y2={plot.y(tick)} />
            <text x="58" y={plot.y(tick) + 4} textAnchor="end">{formatTick(tick, yMode)}</text>
          </g>
        ))}
        {series.map((group) => group.bins.map((item, index) => (
          <rect key={`${group.index}-${index}`} x={plot.x(item.x0!)} y={plot.y(binValue(item, group.values.length, yMode))}
            width={Math.max(0, plot.x(item.x1!) - plot.x(item.x0!) - 1)} height={260 - plot.y(binValue(item, group.values.length, yMode))}
            fill={group.color} fillOpacity={layout === 'overlay' ? 0.42 : 0.75} stroke={group.color} strokeWidth="1">
            <title>{`${groupName(group)}, ${item.x0} to ${item.x1}: ${item.length} students`}</title>
          </rect>
        )))}
        <line className="chart-axis" x1="70" x2="890" y1="260" y2="260" />
        <line className="chart-axis" x1="70" x2="70" y1="20" y2="260" />
        {plot.x.ticks(6).map((tick) => <text className="histogram-tick" key={tick} x={plot.x(tick)} y="280" textAnchor="middle">{tick.toLocaleString()}</text>)}
        <text className="axis-label" x="480" y="310" textAnchor="middle">{attribute}</text>
        <text className="axis-label" transform="translate(15 140) rotate(-90)" textAnchor="middle">{yAxisLabel(yMode)}</text>
      </svg>
    )
  }

  return (
    <div className="comparison-content">
      <div className="comparison-controls">
        <label className="histogram-controls">Numerical attribute
          <select value={attribute} onChange={(event) => setSelected(event.target.value)}>
            {attributes.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <div className="histogram-controls"><span>Display</span><ToggleGroup label="Display" options={LAYOUT_OPTIONS} value={layout} onChange={setLayout} /></div>
        {colorGroups && <div className="histogram-controls"><span>Groups</span><ToggleGroup label="Groups" options={SOURCE_OPTIONS} value={source} onChange={setChosenSource} /></div>}
        <div className="histogram-controls"><span>Y axis</span><ToggleGroup label="Y axis" options={Y_AXIS_OPTIONS} value={yMode} onChange={setYMode} /></div>
      </div>
      {!groups.length ? <p className="muted-status">Select up to four groups in the student landscape above to compare their distributions.</p> : (
        <div className="comparison-results">
          <div className={`comparison-plots ${layout === 'juxtaposed' ? 'juxtaposed' : ''}`}>
            {plot ? layout === 'overlay' ? renderPlot(plot.series, 'Overlaid groups') : plot.series.map((group) => {
              const isExpanded = expanded === group.index
              const toggle = () => setExpanded(isExpanded ? null : group.index)
              return (
                <div key={group.index} className={`comparison-panel zoomable ${isExpanded ? 'expanded' : ''}`} role="button" tabIndex={0} aria-expanded={isExpanded}
                  title={isExpanded ? 'Click to shrink' : 'Click to enlarge'} onClick={toggle}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() } }}>
                  <h3 style={{ color: group.color }}>{groupName(group)}</h3>{renderPlot([group], groupName(group))}
                </div>
              )
            }) : <p className="muted-status">{hidden.size === groups.length ? 'All groups are hidden. Click a row in the statistics table to show it again.' : 'No valid numerical values are available for the selected groups.'}</p>}
          </div>
          <div className="statistics-wrap">
            <table className="statistics-table">
              <caption>Group statistics <span className="visible-count">{groups.length - hidden.size} of {groups.length} groups visible</span>{hidden.size > 0 && <button className="text-button" onClick={() => setHidden(new Set())}>Show all</button>}</caption>
              <thead><tr><th scope="col">Group</th><th scope="col">Mean</th><th scope="col">Population SD</th><th scope="col">Valid / selected</th></tr></thead>
              <tbody>{chart.series.map((group) => (
                <tr key={group.index} className={`group-row ${hidden.has(group.index) ? 'hidden' : ''}`} style={{ color: group.color }} tabIndex={0} aria-pressed={!hidden.has(group.index)}
                  title={hidden.has(group.index) ? 'Click to show this group' : 'Click to hide this group'}
                  onClick={() => toggleGroup(group.index)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleGroup(group.index) } }}><th scope="row"><span className="group-swatch" style={{ backgroundColor: group.color }} />{groupName(group)}</th><td>{format(group.average)}</td><td>{format(group.deviation)}</td><td>{group.values.length.toLocaleString()} / {group.indices.length.toLocaleString()}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
