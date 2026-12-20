import { useEffect, useRef } from 'react'
import {
  baci,
  bilateral,
  compact,
  concentration,
  exact,
  format,
  metrics,
  scope,
  share,
  type Direction,
  type Metric,
  type Period,
  type Value,
} from './economics'
import type { Entry } from './geography'

import { rank } from './profile'
export const baciLabel = (year: number) => 'CEPII BACI · ' + year + (year === 2024 ? ' provisional' : '')
export const reason = (entry: Entry, m: Metric, partner: string) => {
  if (!entry.code) return 'No matching economy in this snapshot.'
  if (!baci(m))
    return entry.ref?.wdi
      ? 'A required World Bank observation is missing for this year.'
      : 'Outside the World Bank panel.'
  if (entry.code === 'MYT') return 'Mayotte is listed but has no separate BACI flows.'
  if (!entry.ref?.baci) return 'Outside this BACI edition.'
  if (bilateral(m))
    return partner === entry.code
      ? 'The reference economy cannot trade with itself.'
      : 'No recorded flow for this pair. A missing record does not establish zero trade.'
  return 'No reported partner total for this year.'
}

type Props = {
  entry: Entry
  metric: Metric
  year: number
  base: number
  current: Value
  prior: Value
  result: Value
  now: Period
  partner: string
  names: Record<string, string>
  direction: Direction
  setDirection: (d: Direction) => void
  pick: (code: string) => void
  openProfile: () => void
  close: () => void
  count: number
  setCount: (count: number) => void
  loading: boolean
  failed: boolean
  wdiUpdated?: string
}

export default function Panel(p: Props) {
  const { entry, metric, year, base, current, prior, result, now, partner, names, direction } = p
  const key = entry.code ?? ''
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [entry.name, metric, partner])
  const row = now.wdi?.[key]
  const number = (column: string) => row?.[now.columns.indexOf(column)] ?? null
  const book = now.graph?.[direction][key]
  const ranked = rank(book)
  const buying = direction === 'imports'
  const usd = book?.partners[partner]
  const pair = bilateral(metric)
  const hhi = concentration(metric)
  const gap = entry.region ? '' : 'No separate polygon at this scale'
  const source = baci(metric) ? 'CEPII BACI' : 'World Bank WDI'
  const label = pair
    ? (buying ? 'Imports from ' : 'Exports to ') + (names[partner] ?? partner)
    : metrics[metric]
  const measures = [
    ['GDP', 'gdpUsd'],
    ['Population', 'population'],
    ['GDP per person', 'gdpPerCapitaUsd'],
    ['GDP growth', 'growthPct'],
    ['Exports · goods & services', 'exportsPct'],
    ['Imports · goods & services', 'importsPct'],
    ['Openness · goods & services', 'tradePct'],
    ['Merchandise exports', 'goodsExportsUsd'],
    ['Merchandise imports', 'goodsImportsUsd'],
    ['Merchandise balance', 'goodsBalanceUsd'],
    ['Merchandise exports / GDP', 'goodsExportsPct'],
    ['Merchandise imports / GDP', 'goodsImportsPct'],
    ['Merchandise openness', 'goodsTradePct'],
  ]
  return (
    <aside ref={panel} className="panel" aria-label="Country information">
      <div className="panelHead">
        <div>
          <div className="kicker">Economy profile</div>
          <h1>{entry.name}</h1>
        </div>
        <button className="close" aria-label="Close country panel" onClick={p.close}>
          ×
        </button>
      </div>
      <output>
        {[key, gap, !key ? 'No matching economy in this snapshot' : ''].filter(Boolean).join(' · ')}
      </output>
      {key && (
        <button className="openProfile" onClick={p.openProfile}>
          Full country profile <span aria-hidden="true">↗</span>
        </button>
      )}
      {metric !== 'geography' && (
        <>
          <div className="reading" aria-live="polite" aria-atomic="true">
            <div className="eyeline">{label}</div>
            <strong data-testid="primary">{format(current, metric)}</strong>
            <span>{hhi ? 'HHI' : pair ? 'of ' + direction : 'of GDP'}</span>
            <div className="byline">
              {source} · {year}
              {baci(metric) && year === 2024 ? ' provisional' : ''} ·{' '}
              {scope(metric).replace('BACI · ', '')}
            </div>
            {base !== 0 && (
              <div className="compareRead">
                <span>
                  {base}
                  {baci(metric) && base === 2024 ? ' provisional' : ''} · {format(prior, metric)}
                </span>
                <b data-testid="change">Δ {format(result, metric, true)}</b>
              </div>
            )}
            {pair && usd !== undefined && book && (
              <p className="equation">
                {buying ? names[partner] : entry.name} → {buying ? entry.name : names[partner]}
                <br />
                {exact(usd)} / {exact(book.total)} USD
                <br />
                Bilateral value / {entry.name}’s total recorded {direction}
              </p>
            )}
            {result === null && (
              <p className="notice">
                {p.loading
                  ? 'Loading selected years…'
                  : p.failed
                    ? 'Selected data could not be loaded.'
                    : current === null
                      ? reason(entry, metric, partner)
                      : 'No matching observation in ' + base + '.'}
              </p>
            )}
          </div>
          {now.wdi && (
            <details>
              <summary>
                Economic indicators <span>WDI · {year}</span>
              </summary>
              <p>
                World Bank · updated {p.wdiUpdated}. Current USD, people and percentages. Trade ratios
                use GDP.
              </p>
              <dl>
                {measures.map(([text, column]) => {
                  const n = number(column)
                  return (
                    <div key={column}>
                      <dt>{text}</dt>
                      <dd title={n === null ? 'Unavailable' : exact(n)}>
                        {column.endsWith('Pct')
                          ? format(n, 'tradePct')
                          : compact(n, column !== 'population')}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </details>
          )}
          <section className="partners">
            <div className="between">
              <h2>Trading partners</h2>
              {now.graph && (
                <select
                  aria-label="Number of partners"
                  value={p.count}
                  onChange={(e) => p.setCount(+e.target.value)}
                >
                  {[5, 10, 20, 250].map((n) => (
                    <option value={n} key={n}>
                      {n === 250 ? 'All' : 'Top ' + n}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {!now.graph ? (
              <p>
                {year >= 2022 && year <= 2024
                  ? p.loading
                    ? 'Loading BACI…'
                    : 'Trade flows unavailable.'
                  : 'Bilateral data is available for 2022–2024 only. Select one of those years to explore partners.'}
              </p>
            ) : (
              <>
                <div className="byline">{baciLabel(year)} · Merchandise</div>
                <div className="switch">
                  {(['imports', 'exports'] as const).map((d) => (
                    <button key={d} aria-pressed={direction === d} onClick={() => p.setDirection(d)}>
                      {d === 'imports' ? 'Imports' : 'Exports'}
                    </button>
                  ))}
                </div>
                {!book ? (
                  <p>{reason(entry, 'supplierHhi', partner)}</p>
                ) : (
                  <>
                    <div className="between total">
                      <span>
                        {buying ? 'Imports into' : 'Exports from'} {entry.name}
                      </span>
                      <b title={exact(book.total) + ' USD'}>{compact(book.total)}</b>
                    </div>
                    <div className="byline">
                      {buying ? 'Supplier' : 'Market'} HHI ·{' '}
                      {format(
                        now.hhi?.[key]?.[buying ? 'supplierHhi' : 'marketHhi'] ?? null,
                        'supplierHhi',
                      )}
                    </div>
                    <div className="partnerHeader">
                      <span>{buying ? 'Supplier' : 'Market'}</span>
                      <span>USD</span>
                      <span>Share</span>
                    </div>
                    {ranked.slice(0, p.count).map(([code, amount]) => {
                      const pct = share(book, code)!
                      const text = names[code] ?? code
                      return (
                        <button
                          key={code}
                          className={'partner ' + (pair && partner === code ? 'chosen' : '')}
                          disabled={code === 'S19'}
                          title={text + ' · ' + exact(amount) + ' USD'}
                          onClick={() => p.pick(code)}
                        >
                          <span>{text}</span>
                          <span>{compact(amount)}</span>
                          <b>{format(pct, 'from')}</b>
                          <i style={{ width: (100 * amount) / ranked[0][1] + '%' }} />
                        </button>
                      )
                    })}
                    <p>
                      Share of all recorded {direction} in current USD, including residual areas. Bars
                      are relative to the largest partner. Select a partner to map its share across
                      economies.
                    </p>
                  </>
                )}
              </>
            )}
          </section>
        </>
      )}
      {metric === 'geography' && (
        <p>Geographic preview. Select an economic indicator to explore the annual data.</p>
      )}
    </aside>
  )
}
