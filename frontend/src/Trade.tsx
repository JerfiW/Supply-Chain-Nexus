import { useRef, useState } from 'react'
import { useSeries } from './data'
import { compact, exact, format, share, type Direction, type Manifest } from './economics'
import { chapters } from './chapters'
import { Chart } from './History'
import { baciLabel } from './Panel'
import {
  bacYears,
  baciCredit,
  bilateralStats,
  chapterBook,
  download,
  partnerExposure,
  productHhi,
  rank,
  type Annual,
} from './profile'

type Props = {
  meta: Manifest
  year: number
  code: string
  names: Record<string, string>
  products: boolean
  side: Direction
  setSide: (side: Direction) => void
  mapPair: (side: Direction, partner: string) => void
}
export default function Trade(p: Props) {
  const [attempt, retry] = useState(0)
  const { data, error } = useSeries(p.meta, 2022, 2024, p.products ? 'products' : 'partners', attempt)
  if (error)
    return (
      <div role="alert">
        Could not load {p.products ? 'product' : 'partner'} data.{' '}
        <button onClick={() => retry(attempt + 1)}>Retry</button>
      </div>
    )
  if (!data) return <p role="status">Loading BACI…</p>
  return <Breakdown {...p} data={data} />
}
function Breakdown({
  year,
  side,
  setSide,
  code,
  names,
  products,
  data,
  mapPair,
}: Props & { data: Annual[] }) {
  const [limit, setLimit] = useState(10)
  const [focus, select] = useState('')
  const detail = useRef<HTMLElement>(null)
  function inspect(key: string) {
    select(key)
    if (window.matchMedia('(max-width:1000px)').matches) detail.current?.focus()
  }
  const buying = side === 'imports'
  const name = names[code]
  const books = data.map((d) => (products ? chapterBook(d.products, code, side) : d.graph?.[side][code]))
  const index = bacYears.indexOf(year)
  const book = books[index]
  if (!book)
    return (
      <p>
        {baciLabel(year)} · No recorded {side} for {name}.
      </p>
    )
  const list = rank(book)
  const label = (key: string) =>
    products ? 'HS ' + key + ' · ' + chapters[key] : names[key] + (key === 'S19' ? ' (residual)' : '')
  const selected = focus || list[0][0]
  const shares = books.map((b) => share(b, selected))
  const stats = bilateralStats(data[index], code, selected, side)
  const usd = book.partners[selected]
  const noun = products ? 'Chapter' : buying ? 'Supplier' : 'Destination'
  const title = products ? 'Product composition' : buying ? 'Import suppliers' : 'Export destinations'
  const flow = buying ? 'Imports into ' : 'Exports from '
  const allKeys = [...new Set(books.flatMap((b) => Object.keys(b?.partners ?? {})))].sort((a, b) =>
    label(a).localeCompare(label(b)),
  )
  function exportRows() {
    download([code, side, products ? 'chapters' : 'partners'].join('-'), [
      [
        'Year',
        'Economy',
        'Code',
        'Direction',
        products ? 'HS22 chapter' : 'Partner code',
        'Label',
        'Current USD',
        'Recorded total USD',
        'Share (%)',
        ...(products
          ? ['Chapter HHI']
          : [
              'Partner ' + stats.reverse + ' USD',
              'Share of partner ' + stats.reverse + ' (%)',
              'Reporter balance USD (blank = unavailable)',
            ]),
        'Source',
      ],
      ...books.flatMap((b, i) =>
        rank(b).map(([k, v]) => {
          const { reverseTotal, reverseShare, balance } = bilateralStats(data[i], code, k, side)
          return [
            bacYears[i],
            name,
            code,
            side,
            products ? 'HS ' + k : k,
            label(k),
            v,
            b!.total,
            share(b, k),
            ...(products ? [productHhi(b)] : [reverseTotal, reverseShare, balance]),
            baciCredit(bacYears[i]),
          ]
        }),
      ),
    ])
  }
  return (
    <>
      <div className="tradeTitle">
        <div>
          <h2>{title}</h2>
          <p>
            {baciLabel(year)} · Merchandise only · {flow}
            {name}
          </p>
        </div>
        <div className="switch">
          {(['imports', 'exports'] as const).map((d) => (
            <button
              key={d}
              aria-pressed={side === d}
              onClick={() => {
                setSide(d)
                select('')
              }}
            >
              {d === 'imports' ? 'Imports' : 'Exports'}
            </button>
          ))}
        </div>
        <button className="action" onClick={exportRows}>
          Download 2022–24 CSV
        </button>
      </div>
      <div className="columns breakdown">
        <section className="card">
          <div className="between">
            <div>
              <div className="kicker">
                Recorded {side} · {year}
              </div>
              <h2>{exact(book.total)} USD</h2>
            </div>
            <select
              aria-label="Show ranked rows"
              value={limit}
              onChange={(e) => setLimit(+e.target.value)}
            >
              {[5, 10, 20, 250].map((n) => (
                <option key={n} value={n}>
                  {n === 250 ? 'All' : 'Top ' + n}
                </option>
              ))}
            </select>
          </div>
          <p>
            Share of all recorded {side} by {name}, including residual areas and unspecified goods. Bars
            scale to the largest row. Select a row to see its history.
          </p>
          <div className="barRow barHeading">
            <span>{noun}</span>
            <span>Current USD</span>
            <span>Share</span>
          </div>
          <div className="ranked">
            {list.slice(0, limit).map(([k, v]) => (
              <button
                className="barRow"
                key={k}
                aria-pressed={k === selected}
                onClick={() => inspect(k)}
                title={exact(v) + ' USD'}
              >
                <span>{label(k)}</span>
                <span>{compact(v)}</span>
                <b>{format(share(book, k), 'from')}</b>
                <i style={{ width: (100 * v) / list[0][1] + '%' }} />
              </button>
            ))}
          </div>
          <p>
            {products
              ? 'HS22 groups use the first two digits of each product code. Labels are abbreviated. HS 99 includes unspecified goods. These groups combine products from all partners.'
              : 'Other Asia, nes (S19) is a residual trading area. It can appear in rankings and totals but has no map link.'}{' '}
            Only positive flows are recorded. Absent rows do not establish zero trade.
          </p>
        </section>
        <section ref={detail} tabIndex={-1} aria-label="Trade detail" className="card inspection">
          <label>
            Inspect {noun.toLowerCase()}
            <select
              aria-label={'Inspect ' + noun.toLowerCase()}
              value={selected}
              onChange={(e) => select(e.target.value)}
            >
              {allKeys.map((k) => (
                <option value={k} key={k}>
                  {label(k)}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite">
            <h2>
              {products
                ? label(selected)
                : buying
                  ? names[selected] + ' → ' + name
                  : name + ' → ' + names[selected]}
            </h2>
            <strong>{format(shares[index], 'from')}</strong> of {name}’s {side}
            <p>
              {baciLabel(year)} ·{' '}
              {usd === undefined
                ? 'No recorded flow'
                : exact(usd) + ' / ' + exact(book.total) + ' current USD'}
            </p>
            {products && (
              <p>
                Across all chapters, {side} HHI is {format(productHhi(book), 'supplierHhi')}. This adds
                squared chapter shares as fractions. A value near 1 means trade is concentrated in a
                single chapter.
              </p>
            )}
            {!products && (
              <>
                <p>
                  Same flow as a share of {names[selected]}’s {stats.reverse} ·{' '}
                  {format(stats.reverseShare, 'from')}
                  {stats.reverseTotal !== null ? ' of ' + exact(stats.reverseTotal) + ' USD' : ''}
                </p>
                <p>
                  {name}’s balance with {names[selected]} ·{' '}
                  {stats.balance === null ? 'Unavailable' : exact(stats.balance) + ' USD'} (exports minus
                  imports)
                </p>
                {selected !== 'S19' && (
                  <button className="action" onClick={() => mapPair(side, selected)}>
                    Map this {noun.toLowerCase()} ↗
                  </button>
                )}
              </>
            )}
          </div>
          <h3>
            Share of {name}’s {side}
          </h3>
          <p>CEPII BACI · 2022–2024 · 2024 provisional</p>
          <Chart
            key={side + selected + year}
            years={bacYears}
            lines={[{ label: products ? 'HS ' + selected : names[selected], values: shares }]}
            print={(v) => format(v, 'from')}
            selected={year}
          />
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th>Current USD</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b, i) => (
                <tr key={i}>
                  <th>{bacYears[i]}</th>
                  <td>
                    {b?.partners[selected] === undefined ? 'Unavailable' : exact(b.partners[selected])}
                  </td>
                  <td>{format(shares[i], 'from')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      {!products && (
        <section className="card exposure">
          <h2>
            {buying
              ? 'Where is ' + name + ' a leading buyer?'
              : 'Where is ' + name + ' a leading supplier?'}
          </h2>
          <p>
            {baciLabel(year)} · Five largest shares of each partner’s own merchandise {stats.reverse}.
            Each row uses a different total. These shares measure gross exposure and cannot establish
            political leverage.
          </p>
          <div className="barRow barHeading">
            <span>{noun}</span>
            <span>Partner {stats.reverse}</span>
            <span>Share</span>
          </div>
          {partnerExposure(data[index], code, side)
            .slice(0, 5)
            .map((row) => (
              <button
                key={row.key}
                className="barRow"
                aria-pressed={selected === row.key}
                onClick={() => {
                  select(row.key)
                  detail.current?.focus()
                }}
              >
                <span>{label(row.key)}</span>
                <span>{compact(row.reverseTotal)}</span>
                <b>{format(row.reverseShare, 'from')}</b>
                <i style={{ width: row.reverseShare + '%' }} />
              </button>
            ))}
        </section>
      )}
    </>
  )
}
