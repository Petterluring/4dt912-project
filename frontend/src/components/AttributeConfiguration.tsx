import { useState } from 'react'
import type { AttributeTypes } from '../api/dataset'
import { ATTRIBUTE_GROUPS } from './attributeGroups'

type AttributeConfigurationProps = {
  attributes: AttributeTypes | null
  selected: string[]
  loadingAttributes: boolean
  attributeError: string
  loadingProjection: boolean
  onRetry: () => void
  onToggleAttribute: (name: string) => void
  onToggleGroup: (names: string[]) => void
  onSelectAll: () => void
  onClear: () => void
  onRun: () => void
}

function AttributeConfiguration({
  attributes,
  selected,
  loadingAttributes,
  attributeError,
  loadingProjection,
  onRetry,
  onToggleAttribute,
  onToggleGroup,
  onSelectAll,
  onClear,
  onRun,
}: AttributeConfigurationProps) {
  const [search, setSearch] = useState('')
  const allAttributes = attributes ? ATTRIBUTE_GROUPS.flatMap(({ key }) => attributes[key]) : []
  const normalizedSearch = search.toLowerCase()

  return (
    <aside className="panel sidebar">
      <div className="sidebar-heading"><div><div className="section-kicker">CONFIGURATION</div><h2>Attributes</h2></div><span className="settings-icon" aria-hidden="true">☷</span></div>
      <p className="sidebar-description">Choose which attributes shape the projection.</p>
      {attributeError ? (
        <div className="error-box" role="alert">{attributeError}<button className="text-button" onClick={onRetry}>Try again</button></div>
      ) : loadingAttributes ? <p className="muted-status">Loading attributes...</p> : (
        <>
          <div className="selection-summary"><span><strong>{selected.length}</strong> included</span><span className="summary-divider" /><span><strong>{allAttributes.length - selected.length}</strong> excluded</span></div>
          <div className="search-wrap"><span aria-hidden="true">⌕</span><input aria-label="Search attributes" type="search" placeholder="Search attributes..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <div className="list-toolbar"><span>ATTRIBUTES <span className="total-count">{allAttributes.length}</span></span><div><button className="text-button" onClick={onSelectAll}>Select all</button><span className="toolbar-divider">/</span><button className="text-button" onClick={onClear}>Clear</button></div></div>
          <div className="attribute-list">
            {ATTRIBUTE_GROUPS.map(({ key, label }) => {
              const groupAttributes = attributes?.[key] ?? []
              const visible = groupAttributes.filter((name) => name.toLowerCase().includes(normalizedSearch))
              if (!visible.length) return null
              const allIncluded = groupAttributes.every((name) => selected.includes(name))
              const someIncluded = groupAttributes.some((name) => selected.includes(name))
              return <section className="attribute-group" key={key}>
                <div className="group-heading"><h3>{label} <span>{groupAttributes.length}</span></h3><label className="group-toggle"><span className={`attribute-state ${allIncluded ? 'included' : someIncluded ? 'mixed' : ''}`}>{allIncluded ? 'All included' : someIncluded ? 'Mixed' : 'All excluded'}</span><span className="switch"><input type="checkbox" checked={allIncluded} ref={(input) => { if (input) input.indeterminate = someIncluded && !allIncluded }} onChange={() => onToggleGroup(groupAttributes)} aria-label={`Include all ${label.toLowerCase()} attributes`} /><span className="switch-track" /></span></label></div>
                {visible.map((name) => (
                  <label className="attribute-row" key={name}><span className="attribute-name">{name}</span><span className={`attribute-state ${selected.includes(name) ? 'included' : ''}`}>{selected.includes(name) ? 'Included' : 'Excluded'}</span><span className="switch"><input type="checkbox" checked={selected.includes(name)} onChange={() => onToggleAttribute(name)} aria-label={`Include ${name}`} /><span className="switch-track" /></span></label>
                ))}
              </section>
            })}
            {!allAttributes.some((name) => name.toLowerCase().includes(normalizedSearch)) && <p className="muted-status">No matching attributes.</p>}
          </div>
          <div className="sidebar-footer">
            <button className="run-button" disabled={selected.length === 0 || loadingProjection} onClick={onRun}><span aria-hidden="true">✦</span> {loadingProjection ? 'Running projection...' : 'Run projection'} <span className="button-arrow" aria-hidden="true">→</span></button>
            <p>{selected.length === 0 ? 'Select at least one attribute to run.' : 'Changes apply when you run a new projection.'}</p>
          </div>
        </>
      )}
    </aside>
  )
}

export default AttributeConfiguration
