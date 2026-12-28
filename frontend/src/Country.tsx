import { useEffect, useRef, useState } from 'react'
import Guide from './Guide'
import { usePeriod } from './data'
import { compact, exact, format, type Direction, type Manifest, type Period } from './economics'
import type { Entry } from './geography'
import { baciLabel, reason } from './Panel'
import {
  display,
  download,
  exposure,
  fields,
  indicators,
  isHhi,
  observation,
  overviewRows,
  sizes,
  type Field,
} from './profile'
import History from './History'
import Trade from './Trade'

type Props = {
  createReport: () => void
  entry: Entry
  entries: Entry[]
  meta: Manifest
  names: Record<string, string>
  year: number
  setYear: (y: number) => void
  initialDirection: Direction
  benchmark: string
  setBenchmark: (c: string) => void
  research: (key: string) => void
  back: () => void
  mapPair: (side: Direction, partner: string) => void
}
type Comparison = { data: Period; year: number; codes: string[]; names: Record<string, string> }
function Concentration({ data, year, codes, names, side }: Comparison & { side: Direction }) {
  const imports = side === 'imports'
  const stats = codes.map((code) => exposure(data, code, side))
  return (
    <section className="card">
      <h2>{imports ? 'Import suppliers' : 'Export markets'}</h2>
      <p>{baciLabel(year)} · Merchandise only</p>
      <table>
        <thead>
          <tr>
            <th>Measure</th>
            {codes.map((c) => (
              <th key={c}>{names[c]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Recorded {side}</th>
            {stats.map((x, i) => (
              <td key={i}>{compact(x.total)}</td>
            ))}
          </tr>
          <tr>
            <th>Largest {imports ? 'supplier' : 'market'}</th>
            {stats.map((x, i) => (
              <td key={i}>{names[x.leader] ?? 'Unavailable'}</td>
            ))}
          </tr>
          {sizes.map((n, j) => (
            <tr key={n}>
              <th>Top {n} share</th>
              {stats.map((x, i) => (
                <td key={i}>{format(x.ratios[j], 'from')}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th>{imports ? 'Supplier' : 'Market'} HHI</th>
            {stats.map((x, i) => (
              <td key={i}>{format(x.hhi, 'supplierHhi')}</td>
            ))}
          </tr>
          <tr>
            <th>Effective partners</th>
            {stats.map((x, i) => (
              <td key={i}>{x.effective === null ? 'Unavailable' : exact(x.effective)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>
  )
}
const tabs = ['Overview', 'Trading partners', 'Product mix']
const headlines: Field[] = ['gdpUsd', 'population', 'gdpPerCapitaUsd', 'growthPct']
export default function Profile({
  createReport,
  entry,
  entries,
  meta,
  names,
  year,
  setYear,
  initialDirection,
  benchmark,
  setBenchmark,
  research,
  back,
  mapPair,
}: Props) {
  const [tab, switchTo] = useState(0)
  const [attempt, retry] = useState(0)
  const [side, setSide] = useState(initialDirection)
  const [trend, choose] = useState<Field>('tradePct')
  const [length, resize] = useState(10)
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [entry.name])
  const period = usePeriod(meta, year, attempt, true, true, true)
  const { data, errors, loading } = period
  const code = entry.code
  const versus =
    benchmark && benchmark !== 'S19' && benchmark !== code && Object.hasOwn(names, benchmark)
      ? benchmark
      : ''
  const codes = code ? [code, ...(versus ? [versus] : [])] : []
  const available = !!meta.baci.years[year]
  const common = { year, codes, names, data }
  const tradeGap = !available ? (
    <div className="card">
      <h2>BACI unavailable in {year}</h2>
      <p>
        Partner shares, concentration and products cover 2022–2024 only. The latest year is provisional.
      </p>
      <button className="action" onClick={() => setYear(2024)}>
        View 2024
      </button>
    </div>
  ) : null
  return (
    <main className="profile">
      <div className="profileTop">
        <div className="researchLinks">
          <button className="back" onClick={back}>
            ← Back to map
          </button>
          {entry.ref?.baci && code !== 'MYT' && (
            <button onClick={() => research('supply')}>
              Product dependencies {available ? year : 2024}&nbsp;↗
            </button>
          )}
          <button onClick={() => research('tiva')}>Trade in Value Added ↗</button>
          {code && <button className="action" onClick={createReport}>Create briefing</button>}
        </div>
        <div className="identity">
          <div className="kicker">Country intelligence{code ? ' / ' + code : ''}</div>
          <h1 tabIndex={-1} ref={ref}>
            {entry.name}
          </h1>
          {!entry.region && <p>No separate polygon at this scale</p>}
        </div>
        <label>
          Observation year
          <select value={year} onChange={(e) => setYear(+e.target.value)}>
            {Object.keys(meta.wdi.coverage)
              .reverse()
              .map((y) => (
                <option key={y}>{y}</option>
              ))}
          </select>
        </label>
        {!tab && code && (
          <label>
            Compare economy
            <select value={versus} onChange={(e) => setBenchmark(e.target.value)}>
              <option value="">No comparison</option>
              {entries
                .filter((e) => e.code && e.code !== code)
                .map((e) => (
                  <option key={e.code} value={e.code}>
                    {e.name}
                  </option>
                ))}
            </select>
          </label>
        )}
      </div>
      <Guide topic="profile" />
      {!code ? (
        <p>No matching economy in this snapshot. Search for another economy above.</p>
      ) : (
        <>
          <div className="profileTabs">
            {tabs.map((label, i) => (
              <button key={i} aria-pressed={tab === i} onClick={() => switchTo(i)}>
                {label}
              </button>
            ))}
            {!tab && (
              <button
                className="action"
                disabled={loading || !!errors.length}
                onClick={() =>
                  download(codes.join('-') + '-' + year, overviewRows(data, year, codes, names))
                }
              >
                Download overview CSV ↓
              </button>
            )}
          </div>
          {tab === 0 ? (
            <>
              <div className="subline">
                World Bank WDI · {year} · Current USD ($) and people · Updated {meta.wdi.updated}
              </div>
              {loading ? (
                <p className="dataSkeleton" role="status">Loading {year}…</p>
              ) : errors.length ? (
                <div role="alert">
                  Could not load {errors.join(', ')}{' '}
                  <button onClick={() => retry(attempt + 1)}>Retry</button>
                </div>
              ) : (
                <>
                  <div className="highlights">
                    {headlines.map((f) => (
                      <div key={f} className="card">
                        <div>{indicators[f]}</div>
                        {codes.map((c) => {
                          const v = observation(data, c, f)
                          return (
                            <div key={c} title={display(v, f, true)}>
                              {versus && <small>{c}</small>} <strong>{display(v, f)}</strong>
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="columns">
                    <section className="card">
                      <h2>Trade & the economy</h2>
                      <p>World Bank WDI · {year} · Current USD and % of GDP</p>
                      <table>
                        <thead>
                          <tr>
                            <th>Measure</th>
                            {codes.map((c) => (
                              <th key={c}>{names[c]}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {fields
                            .filter((f) => !headlines.includes(f) && !isHhi(f))
                            .map((f) => (
                              <tr key={f}>
                                <th>{indicators[f]}</th>
                                {codes.map((c) => {
                                  const v = observation(data, c, f)
                                  return (
                                    <td key={c} title={display(v, f, true)}>
                                      {display(v, f)}
                                    </td>
                                  )
                                })}
                              </tr>
                            ))}
                        </tbody>
                      </table>
                      <p>
                        Exports / GDP compares gross sales abroad with domestic production. Openness adds
                        imports to exports before dividing by GDP. Both can exceed 100% and neither
                        predicts GDP losses. Merchandise excludes services. Balance is exports minus
                        imports.
                      </p>
                    </section>
                    {!available && isHhi(trend) ? (
                      <section className="card history">
                        <h2>{indicators[trend]}</h2>
                        <p>
                          CEPII BACI has no observation in {year}. Select 2022–2024 for concentration
                          history.
                        </p>
                        <button className="action" onClick={() => choose('tradePct')}>
                          View WDI trade openness
                        </button>
                      </section>
                    ) : (
                      <History
                        meta={meta}
                        year={year}
                        codes={codes}
                        names={names}
                        field={trend}
                        choose={choose}
                        length={length}
                        resize={resize}
                      />
                    )}
                  </div>
                  {tradeGap ?? (
                    <>
                      <div className="columns">
                        <Concentration {...common} side="imports" />
                        <Concentration {...common} side="exports" />
                      </div>
                      <p>
                        Top shares add the largest partners’ shares of all recorded trade in that
                        direction, including residual areas. HHI adds squared fractional shares. Higher
                        means more concentrated. Four equal partners give 0.25. The effective count (1 /
                        HHI) expresses the same concentration as equally sized partners. BACI and WDI use
                        different reporting and valuation methods.
                      </p>
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            (tradeGap ??
            (!entry.ref?.baci || code === 'MYT' ? (
              <p>
                {baciLabel(year)} · {reason(entry, 'supplierHhi', '')}
              </p>
            ) : (
              <Trade
                key={code + tab}
                year={year}
                meta={meta}
                side={side}
                setSide={setSide}
                code={code}
                names={names}
                products={tab === 2}
                mapPair={mapPair}
              />
            )))
          )}
          <p className="profileFoot">
            K, M, B and T mean thousand, million, billion and trillion. Unavailable means an observation
            or required input is missing. Reported zeros stay zero. World Bank WDI covers 1960–2025 with
            gaps. CEPII BACI HS22 V202601 covers 2022–2024 only, with 2024 provisional. Updated{' '}
            {meta.baci.updated}. <a href="data/manifest.json">Sources & credits</a>
          </p>
        </>
      )}
    </main>
  )
}
