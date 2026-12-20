import { useState } from 'react'
import { Chart } from './History'
import {
  format,
  exact,
  share,
  compact,
  change,
  type Direction,
  type Value,
  type Graph,
} from './economics'
import { rank, baciCredit, bacYears, download } from './profile'
import { classification } from './commodities'
import { concentration, candidates, relationship, ratio, rca, type Market } from './products'
export type Selection = {
  markets: Market[]
  year: number
  side: Direction
  code: string
  partner: string
  names: Record<string, string>
  codes: string[]
  scope: string
  all?: Graph
}
const percent = (v: Value) => format(v, 'from')
const hhi = (v: Value) => format(v, 'supplierHhi')
const number = (v: Value) => (v === null ? 'Unavailable' : exact(v))
const index = (v: Value) =>
  v === null ? 'Unavailable' : v !== 0 && v < 0.01 ? v.toExponential(2) : v.toFixed(2)
const direction = (side: Direction) => (side === 'imports' ? 'Supplier' : 'Destination')
export function Summary({
  s,
  limit,
  inspect,
}: {
  s: Selection
  limit: number
  inspect: (key: string) => void
}) {
  const { markets, year, side, code, names, partner } = s
  const m = markets[year - 2022],
    book = m.flows[side][code]
  const list = rank(book)
  return (
    <section className="card">
      <div className="kicker">
        Recorded {side} · {year}
      </div>
      <h2>{book ? exact(book.total) + ' current USD' : 'Unavailable'}</h2>
      {!book ? (
        <p>No recorded {side} for this selection. Missing records cannot establish zero trade.</p>
      ) : (
        <>
          <div className="between mini">
            <span>
              {direction(side)} HHI <b>{hhi(concentration(book))}</b>
            </span>
            <span>
              Top 3 <b>{percent(ratio(book, 3))}</b>
            </span>
          </div>
          <div className="barRow barHeading">
            <span>{direction(side)}</span>
            <span>USD</span>
            <span>Share</span>
          </div>
          <div className="ranked">
            {list.slice(0, limit).map(([k, v]) => (
              <button
                key={k}
                className="barRow"
                aria-pressed={partner === k}
                title={exact(v) + ' USD'}
                onClick={() => inspect(k)}
              >
                <span>{names[k]}</span>
                <span>{compact(v)}</span>
                <b>{percent(share(book, k))}</b>
                <i style={{ width: (100 * v) / list[0][1] + '%' }} />
              </button>
            ))}
          </div>
          <p>
            Share of {names[code]}’s recorded {side} for this selection. Bars scale to the largest
            partner. Select a row for both directions.
          </p>
          <button className="action" onClick={() => inspect(partner)}>
            {names[partner]} · {percent(share(book, partner))} · Bilateral ↗
          </button>
        </>
      )}
    </section>
  )
}
export function Timeline({ s }: { s: Selection }) {
  const { markets, year, side, code, names } = s
  const books = markets.map((m) => m.flows[side][code])
  return (
    <section className="card">
      <h2>
        {names[code]} · {direction(side)} concentration
      </h2>
      <p>
        CEPII BACI · 2022–2024 · 2024 provisional. HHI sums squared partner shares expressed as
        fractions. A higher number means more concentrated trade.
      </p>
      <Chart
        years={bacYears}
        selected={year}
        lines={[{ label: 'HHI', values: books.map(concentration) }]}
        print={hhi}
      />
      <div className="tableScroll" role="region" aria-label="Annual product concentration" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Year</th>
              <th>Current USD</th>
              <th>HHI</th>
              {[1, 3, 5, 10].map((n) => (
                <th key={n}>Top {n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {books.map((b, i) => (
              <tr key={i}>
                <th>{bacYears[i]}</th>
                <td>{number(b?.total ?? null)}</td>
                <td>{hhi(concentration(b))}</td>
                {[1, 3, 5, 10].map((n) => (
                  <td key={n}>{percent(ratio(b, n))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Top shares add up to the first 1, 3, 5 or 10 recorded partners in each year, using all {side} in
        scope as denominator.
      </p>
    </section>
  )
}
export function Pair({ s }: { s: Selection }) {
  const { markets, year, code, partner, names } = s
  const flows = [
    [code, partner],
    [partner, code],
  ]
  const rows = flows.map(([a, b]) => markets.map((m) => relationship(m, a, b)))
  const balance = change(rows[0][year - 2022].value, rows[1][year - 2022].value)
  return (
    <>
      <div className="columns">
        {flows.map(([a, b], i) => {
          const current = rows[i][year - 2022]
          return (
            <section className="card" key={a}>
              <h2>
                {names[a]} → {names[b]}
              </h2>
              <p>{year} · Seller → buyer · current USD</p>
              <strong className="large">{number(current.value)}</strong>
              <p>
                Share of {names[b]}’s imports · <b>{percent(current.purchases)}</b> of{' '}
                {number(current.imports)} USD
              </p>
              <p>
                Share of {names[a]}’s exports · <b>{percent(current.sales)}</b> of{' '}
                {number(current.exports)} USD
              </p>
              <p>
                Buyer share minus seller share · <b>{format(current.gap, 'from', true)}</b>
              </p>
              <p>
                Supplier rank in {names[b]} · {number(current.supplierRank)}
                <br />
                Destination rank for {names[a]} · {number(current.destinationRank)}
              </p>
              <Chart
                years={bacYears}
                selected={year}
                print={percent}
                lines={[
                  { label: 'Buyer imports', values: rows[i].map((x) => x.purchases) },
                  { label: 'Seller exports', values: rows[i].map((x) => x.sales) },
                ]}
              />
              <table>
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Current USD</th>
                    <th>Buyer %</th>
                    <th>Seller %</th>
                  </tr>
                </thead>
                <tbody>
                  {rows[i].map((r, j) => (
                    <tr key={j}>
                      <th>{bacYears[j]}</th>
                      <td>{number(r.value)}</td>
                      <td>{percent(r.purchases)}</td>
                      <td>{percent(r.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        })}
      </div>
      <p>
        {names[code]}’s {year} balance with {names[partner]} · {number(balance)} USD (exports minus
        imports). Each flow is compared to the buyer’s total imports and the seller’s total exports in
        the same scope. A percentage-point gap describes relative exposure and cannot establish
        geopolitical leverage.
      </p>
    </>
  )
}
export function Alternatives({ s, inspect }: { s: Selection; inspect: (k: string) => void }) {
  const { markets, year, code, names } = s
  const [filter, setFilter] = useState('all')
  const m = markets[year - 2022],
    book = m.flows.imports[code]
  const options = candidates(m, code).filter(
    ([k]) => filter === 'all' || (filter === 'existing') === (book?.partners[k] !== undefined),
  )
  return (
    <section className="card">
      <div className="between">
        <h2>Possible suppliers to {names[code]}</h2>
        <select aria-label="Supplier status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All exporters</option>
          <option value="existing">Existing suppliers</option>
          <option value="other">No recorded link</option>
        </select>
      </div>
      <p>
        Ordered by {year} recorded exports worldwide, excluding the importer and residual areas as
        candidates. World shares include residual trade. Select an exporter for both directions.
      </p>
      <p className="caution">
        Exports do not prove spare capacity, willingness to supply, feasible logistics, political
        reliability or immediate replacement. Products within a group may be unsuitable substitutes.
      </p>
      {!book && <p>No import observations for {names[code]}. Trading relationships are unknown.</p>}
      <div className="tableScroll" role="region" aria-label="Candidate exporters" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Exporter</th>
              {bacYears.map((y) => (
                <th key={y}>Exports {y} ($)</th>
              ))}
              <th>World share</th>
              <th>To {code} ($)</th>
              <th>Import share</th>
            </tr>
          </thead>
          <tbody>
            {options.map(([k]) => (
              <tr key={k}>
                <th>
                  <button onClick={() => inspect(k)}>{names[k]}</button>
                </th>
                {markets.map((v, i) => (
                  <td key={i}>{compact(v.exporters.partners[k] ?? null)}</td>
                ))}
                <td>{percent(share(m.exporters, k))}</td>
                <td>{book?.partners[k] === undefined ? 'No record' : compact(book.partners[k])}</td>
                <td>{percent(share(book, k))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!options.length && <p>No matching exporters.</p>}
    </section>
  )
}
export function Rankings({ s, select }: { s: Selection; select: (c: string) => void }) {
  const { markets, year, side, all, names } = s
  const m = markets[year - 2022]
  const [sort, order] = useState('exports')
  const metric = (c: string) =>
    sort === 'exports'
      ? m.exporters.partners[c]
      : sort === 'imports'
        ? m.importers.partners[c]
        : sort === 'rca'
          ? rca(m, all, c)
          : concentration(m.flows[side][c])
  const keys = [...new Set([...Object.keys(m.exporters.partners), ...Object.keys(m.importers.partners)])]
    .filter((c) => metric(c) != null)
    .sort((a, b) => metric(b)! - metric(a)!)
  return (
    <section className="card">
      <div className="between">
        <h2>Global distribution</h2>
        <select aria-label="Rank economies by" value={sort} onChange={(e) => order(e.target.value)}>
          <option value="exports">Largest exporters</option>
          <option value="imports">Largest importers</option>
          <option value="risk">{direction(side)} HHI</option>
          <option value="rca">Export specialisation</option>
        </select>
      </div>
      <p>
        {year} world exports · {exact(m.total)} current USD · Global exporter HHI{' '}
        {hhi(concentration(m.exporters))}. The concentration ranking screens for exposure to a small
        number of partners. Small trade totals and reporting gaps can inflate it.
      </p>
      <p>
        RCA compares the product’s share of each economy’s exports with its share of world exports.
        Values above 1 indicate relative specialisation. Gross exports can include re-exports. Capacity
        and predicted losses cannot be inferred.
      </p>
      <div className="tableScroll" role="region" aria-label="Economy rankings" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Economy</th>
              <th>Exports ($)</th>
              <th>World exports</th>
              <th>Imports ($)</th>
              <th>World imports</th>
              <th>{direction(side)} HHI</th>
              <th>RCA</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((c) => (
              <tr key={c}>
                <th>
                  <button disabled={c === 'S19'} onClick={() => select(names[c])}>
                    {names[c]}
                  </button>
                </th>
                <td>{compact(m.exporters.partners[c] ?? null)}</td>
                <td>{percent(share(m.exporters, c))}</td>
                <td>{compact(m.importers.partners[c] ?? null)}</td>
                <td>{percent(share(m.importers, c))}</td>
                <td>{hhi(concentration(m.flows[side][c]))}</td>
                <td>{index(rca(m, all, c))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Global exporter concentration</h3>
      <table>
        <thead>
          <tr>
            <th>Year</th>
            <th>World exports ($)</th>
            <th>HHI</th>
          </tr>
        </thead>
        <tbody>
          {markets.map((v, i) => (
            <tr key={i}>
              <th>{bacYears[i]}</th>
              <td>{number(v.total)}</td>
              <td>{hhi(concentration(v.exporters))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
export function exportMarket(s: Selection, tab: number) {
  const { markets, year, code, partner, codes, side, scope, all } = s
  const rows: (string | Value)[][] = []
  const fields =
    tab === 3
      ? [
          'Area',
          'Exports USD',
          'World export %',
          'Imports USD',
          'World import %',
          side + ' HHI',
          'RCA',
          'Global export HHI',
        ]
      : [
          'Seller',
          'Buyer',
          'USD',
          'Seller exports USD',
          'Buyer imports USD',
          'Seller %',
          'Buyer %',
          'Buyer minus seller pp',
          'Supplier rank',
          'Destination rank',
          side + ' HHI of ' + code,
          'Top 1 %',
          'Top 3 %',
          'Top 5 %',
          'Top 10 %',
          'World export share of seller %',
        ]
  rows.push(['Year', 'Scope', 'HS22 codes', 'Classification', ...fields, 'Source'])
  markets.forEach((m, i) => {
    const y = bacYears[i]
    const push = (cells: (string | Value)[]) =>
      rows.push([y, scope, codes.join(' | '), classification, ...cells, baciCredit(y)])
    if (tab === 3) {
      if (y === year)
        for (const k of new Set([
          ...Object.keys(m.exporters.partners),
          ...Object.keys(m.importers.partners),
        ]))
          push([
            k,
            m.exporters.partners[k] ?? null,
            share(m.exporters, k),
            m.importers.partners[k] ?? null,
            share(m.importers, k),
            concentration(m.flows[side][k]),
            rca(m, all, k),
            concentration(m.exporters),
          ])
      return
    }
    const pairs =
      tab === 1
        ? [
            [code, partner],
            [partner, code],
          ]
        : tab === 2
          ? candidates(m, code).map(([k]) => [k, code])
          : rank(m.flows[side][code]).map(([k]) => (side === 'imports' ? [k, code] : [code, k]))
    const b = m.flows[side][code]
    for (const [seller, buyer] of pairs) {
      const r = relationship(m, seller, buyer)
      push([
        seller,
        buyer,
        r.value,
        r.exports,
        r.imports,
        r.sales,
        r.purchases,
        r.gap,
        r.supplierRank,
        r.destinationRank,
        concentration(b),
        ...[1, 3, 5, 10].map((n) => ratio(b, n)),
        share(m.exporters, seller),
      ])
    }
  })
  download(code + '-' + ['partners', 'bilateral', 'suppliers', 'world'][tab] + '-' + year, rows)
}
