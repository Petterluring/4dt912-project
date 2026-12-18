import { bin, extent, max, mean, scaleLinear } from 'd3'
import { useMemo, useState } from 'react'
import type { DatasetRow } from '../api/dataset'
import ToggleGroup from './ToggleGroup'
import { binValue, formatTick, Y_AXIS_OPTIONS, yAxisLabel, type YAxisMode } from './yAxis'

type Props = {
  attributes: string[]
  rows: DatasetRow[]
  selection?: number[]
}

export default function Histogram({ attributes, rows, selection = [] }: Props) {
  const [selected, setSelected] = useState('')
  const [yMode, setYMode] = useState<YAxisMode>('count')
  const attribute = attributes.includes(selected) ? selected : attributes[0]
  const chart = useMemo(() => {
    if (!attribute) return null
    const values = rows.map((row) => row[attribute]).filter(
      (value): value is number => typeof value === 'number' && Number.isFinite(value),
    )
    if (!values.length) return null

    const average = mean(values)!
    const standardDeviation = Math.sqrt(mean(values, (value) => (value - average) ** 2)!)
    const [minimum, maximum] = extent(values) as [number, number]
    const padding = minimum === maximum ? Math.abs(minimum) * 0.05 || 0.5 : 0
    const x = scaleLinear().domain([minimum - padding, maximum + padding]).nice().range([70, 890])
    const bins = bin().domain(x.domain() as [number, number]).thresholds(x.ticks(12))(values)
        const selectedValues = selection.map((index) => rows[index]?.[attribute]).filter(
      (value): value is number => typeof value === 'number' && Number.isFinite(value),
    )
    const selectedBins = bin().domain(x.domain() as [number, number]).thresholds(x.ticks(12))(selectedValues)
    const y = scaleLinear().domain([0, max(bins, (item) => binValue(item, values.length, yMode)) || 1]).nice().range([260, 20])
    const selectedAverage = selectedValues.length ? mean(selectedValues)! : null
    return { values, average, standardDeviation, x, y, bins, selectedBins, selectedValues, selectedAverage }
  }, [attribute, rows, selection, yMode])

  if (!attributes.length) return <p className="muted-status">No numerical attributes are available.</p>

  return (
    <div className="histogram-content">
      <div className="histogram-details">
        <div className="histogram-controls">
          <label htmlFor="histogram-attribute">Numerical attribute</label>
          <select id="histogram-attribute" value={attribute} onChange={(event) => setSelected(event.target.value)}>
            {attributes.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="histogram-controls">
          <span>Y axis</span>
          <ToggleGroup label="Y axis" options={Y_AXIS_OPTIONS} value={yMode} onChange={setYMode} />
        </div>
        {chart && (
          <div className="histogram-metrics">
            <span>Mean <strong>{chart.average.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></span>
            <span>Population standard deviation <strong>{chart.standardDeviation.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></span>
            <span>Valid observations <strong>{chart.values.length.toLocaleString()} / {rows.length.toLocaleString()}</strong></span>
            {selection.length > 0 && (
              <span>Selected mean <strong>{chart.selectedAverage === null ? 'n/a' : chart.selectedAverage.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong> ({chart.selectedValues.length.toLocaleString()} of {selection.length.toLocaleString()} selected students)</span>
            )}
          </div>
        )}
      </div>
      {chart ? (
        <svg className={`histogram-chart ${selection.length ? 'has-selection' : ''}`} viewBox="0 0 920 320" role="img" aria-label={`Histogram of ${attribute}, ${chart.values.length.toLocaleString()} valid observations`}>
          {chart.y.ticks(5).filter((tick) => yMode === 'density' || Number.isInteger(tick)).map((tick) => (
            <g key={tick} className="chart-grid">
              <line x1="70" x2="890" y1={chart.y(tick)} y2={chart.y(tick)} />
              <text x="58" y={chart.y(tick) + 4} textAnchor="end">{formatTick(tick, yMode)}</text>
            </g>
          ))}
          {chart.bins.map((item, index) => (
            <rect className="histogram-bar" key={index} x={chart.x(item.x0!)} y={chart.y(binValue(item, chart.values.length, yMode))}
              width={Math.max(0, chart.x(item.x1!) - chart.x(item.x0!) - 1)} height={260 - chart.y(binValue(item, chart.values.length, yMode))}>
              <title>{`${item.x0} to ${item.x1}: ${item.length} students`}</title>
            </rect>
          ))}
          {selection.length > 0 && chart.selectedBins.map((item, index) => (
            <rect className="histogram-bar selected" key={`selected-${index}`} x={chart.x(item.x0!)} y={chart.y(binValue(item, chart.selectedValues.length, yMode))}
              width={Math.max(0, chart.x(item.x1!) - chart.x(item.x0!) - 1)} height={260 - chart.y(binValue(item, chart.selectedValues.length, yMode))}>
              <title>{`${item.x0} to ${item.x1}: ${item.length} selected students`}</title>
            </rect>
          ))}
          <line className="chart-axis" x1="70" x2="890" y1="260" y2="260" />
          <line className="chart-axis" x1="70" x2="70" y1="20" y2="260" />
          {chart.x.ticks(6).map((tick) => (
            <text className="histogram-tick" key={tick} x={chart.x(tick)} y="280" textAnchor="middle">{tick.toLocaleString()}</text>
          ))}
          <text className="axis-label" x="480" y="310" textAnchor="middle">{attribute}</text>
          <text className="axis-label" transform="translate(15 140) rotate(-90)" textAnchor="middle">{yAxisLabel(yMode)}</text>
        </svg>
      ) : <p className="muted-status">No valid numerical values are available for this attribute.</p>}
    </div>
  )
}
