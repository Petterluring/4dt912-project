import { useState } from 'react'
import type { AttributeTypes } from '../api/dataset'

const COLOR_GROUPS = [
  { key: 'binary', label: 'Binary' },
  { key: 'nominal', label: 'Nominal' },
] as const

type Props = {
  attributes: AttributeTypes | null
  selected: string | null
  loading: boolean
  error: string
  onChange: (attribute: string | null) => void
}

export default function ColorEncoding({ attributes, selected, loading, error, onChange }: Props) {
  const [search, setSearch] = useState('')
  const query = search.toLowerCase()
  const total = attributes ? COLOR_GROUPS.reduce((sum, { key }) => sum + attributes[key].length, 0) : 0
  const anyVisible = !!attributes && COLOR_GROUPS.some(({ key }) => attributes[key].some((name) => name.toLowerCase().includes(query)))

  return (
    <aside className="panel sidebar">
      <div className="sidebar-heading"><div><div className="section-kicker">APPEARANCE</div><h2>Color encoding</h2></div><span className="settings-icon" aria-hidden="true">◐</span></div>
      <p className="sidebar-description">Color the points by one binary or nominal attribute.</p>
      {error ? <div className="error-box" role="alert">{error}</div> : loading ? <p className="muted-status">Loading attributes...</p> : (
        <>
          <div className="selection-summary"><span>{selected ? <>Coloring by <strong>{selected}</strong></> : <>No color encoding</>}</span></div>
          <div className="search-wrap"><span aria-hidden="true">⌕</span><input aria-label="Search color attributes" type="search" placeholder="Search attributes..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <div className="list-toolbar"><span>ATTRIBUTES <span className="total-count">{total}</span></span><button className="text-button" disabled={!selected} onClick={() => onChange(null)}>Clear</button></div>
          <div className="attribute-list color-attribute-list" role="radiogroup" aria-label="Color by attribute">
            {COLOR_GROUPS.map(({ key, label }) => {
              const names = attributes?.[key] ?? []
              const visible = names.filter((name) => name.toLowerCase().includes(query))
              if (!visible.length) return null
              return <section className="attribute-group" key={key}>
                <div className="group-heading"><h3>{label} <span>{names.length}</span></h3></div>
                {visible.map((name) => (
                  <label className="attribute-row" key={name}>
                    <span className="attribute-name">{name}</span>
                    <input className="color-radio" type="radio" name="color-attribute" checked={selected === name} onChange={() => onChange(name)} aria-label={`Color by ${name}`} />
                  </label>
                ))}
              </section>
            })}
            {!anyVisible && <p className="muted-status">No matching attributes.</p>}
          </div>
        </>
      )}
    </aside>
  )
}
