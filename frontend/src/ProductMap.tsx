import { useState } from 'react'
import { World } from './World'
import { connection, type Arc, type Entry } from './geography'
import { scale, format, share, missing, type Direction } from './economics'
import { concentration, type Market } from './products'
import { rank } from './profile'

export function ProductMap({
  entries,
  entry,
  m,
  side,
  choose,
  limit,
  caption,
  partner,
  names,
}: {
  entries: Entry[]
  entry?: Entry
  m: Market
  side: Direction
  choose: (name: string) => void
  limit: number
  caption: string
  partner: string
  names: Record<string, string>
}) {
  const [mode, view] = useState('hhi')
  const [links, toggle] = useState(true)
  const [reset, refresh] = useState(0)
  const buying = side === 'imports'
  const hhi = mode === 'hhi'
  const metric = hhi ? 'supplierHhi' : 'from'
  const legend = scale(metric, false)
  const colors: Record<string, string> = {},
    hints: Record<string, string> = {}
  const book = m.flows[side][entry?.code ?? '']
  const arcs: Arc[] = []
  const title = hhi
    ? buying
      ? 'Supplier HHI'
      : 'Destination HHI'
    : (buying ? 'Imports from ' : 'Exports to ') + names[partner]
  const candidates = rank(book).slice(0, Math.min(limit, 20))
  for (const area of entries) {
    const b = m.flows[side][area.code ?? '']
    const value = hhi ? concentration(b) : share(b, partner)
    colors[area.name] = legend.fill(value)
    hints[area.name] = title + ' · ' + format(value, metric)
  }
  if (links && book && entry?.region)
    for (const [key, usd] of candidates) {
      const region = entries.find((e) => e.code === key)?.region
      if (region) {
        const a = entry.region
        arcs.push(connection(buying ? region : a, buying ? a : region, (100 * usd) / book.total))
      }
    }
  return (
    <section className="mapArea productMap" aria-label="Product dependency map">
      <div className="controlRow">
        <select value={mode} onChange={(e) => view(e.target.value)} aria-label="Product map indicator">
          <option value="hhi">{buying ? 'Supplier' : 'Destination'} HHI</option>
          <option value="pair">
            {buying ? 'Imports from ' : 'Exports to '}
            {names[partner]}
          </option>
        </select>
        <button className="action" aria-pressed={links} onClick={() => toggle(!links)}>
          {links ? 'Hide links' : 'Show links'}
        </button>
      </div>
      <World
        selected={entry}
        colors={colors}
        hints={hints}
        arcs={arcs}
        choose={choose}
        resetId={reset}
        reset={() => refresh(reset + 1)}
        caption={caption}
      />
      <div className="legend">
        <div className="between">
          <b>{hhi ? 'HHI · 0 to 1' : '% of each economy’s ' + side}</b>
          <span>
            <i style={{ background: missing }} />
            Unavailable
          </span>
        </div>
        <div className="scale">
          {legend.colors.map((color, i) => (
            <div key={color} style={{ background: color }}>
              {i > 0 && <span>{legend.ticks[i - 1]}</span>}
            </div>
          ))}
        </div>
      </div>
      {links && (
        <p>
          {arcs.length}/{candidates.length} links drawn for {entry?.name}. Seller → buyer. Wider lines
          mean a larger share of the selected economy’s {side} (%). Up to 20 trade relationships with
          mapped endpoints. Lines do not show shipping routes.
        </p>
      )}
      <p>
        Natural Earth · Select a map area or search above. Gold links show the selected economy’s top
        partners independently of shading.
      </p>
    </section>
  )
}
