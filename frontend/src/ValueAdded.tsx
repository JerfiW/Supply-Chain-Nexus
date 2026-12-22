import { useMemo, useState } from 'react'
import { useFile, release } from './data'
import Guide from './Guide'
import Industry from './Industry'
import { sectors, type Lens, type Report } from './exposure'
import { Chart } from './History'
import { download } from './profile'
import type { Entry } from './geography'
import type { Value } from './economics'

export type TivaIndex = {
  areas: Record<string, string>
  activities: Record<string, string>
  files: Record<string, string>
  retrieved: string
  measures: string[]
}
export const metadata = (x: unknown) => x as TivaIndex
export const report = (x: unknown) => x as Report
const years = Array.from({ length: 30 }, (_, i) => 1995 + i)
const fields = [
  'Gross exports',
  'Domestic value added in exports',
  'Foreign value added in exports',
  'Domestic value added in foreign final demand',
  'Foreign share of gross exports',
]
const url = 'https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html'
function amount(v: Value, i: number) {
  return v === null
    ? 'Unavailable'
    : v.toLocaleString('en-US', { maximumFractionDigits: 3 }) + (i === 4 ? '%' : '')
}
function tivaKey(e?: Entry) {
  return e?.region?.numeric === '158' ? 'TWN' : (e?.code ?? '')
}

export default function ValueAdded({
  entry,
  entries,
  choose,
  lens,
  update,
}: {
  lens: Lens
  update: (lens: Lens) => void
  entry?: Entry
  entries: Entry[]
  choose: (name: string) => void
}) {
  const links = lens.tab !== 'history'
  const exposure = lens.tab === 'exposure'
  const [year, setYear] = useState(2024)
  const [act, setAct] = useState('_T')
  function switchTab(tab: Lens['tab']) {
    const exporter = !links && Object.hasOwn(sectors, act) ? act : lens.exporter
    update({ ...lens, tab, exporter })
  }
  const [field, select] = useState(4)
  const [attempt, retry] = useState(0)
  const code = tivaKey(entry)
  const index = useFile('tiva/index.json', metadata, attempt, release)
  const meta = index.data
  const path = 'tiva/' + code + '.json'
  const hashes = useMemo(() => ({ files: { [path]: meta?.files[code] ?? '' } }), [path, meta, code])
  const data = useFile((!links || exposure) && meta?.files[code] ? path : '', report, attempt, hashes)
  const rows = data.data?.series[act]
  const origins = data.data?.origins[act]
  const current = rows?.[year - 1995]
  const citation =
    'OECD (2026), Trade in Value Added (TiVA), Principal Indicators levels and shares, OECD Data Explorer ' +
    url +
    ' (accessed ' +
    meta?.retrieved +
    '). Nexus selection. Retain OECD acknowledgement in all subsequent sublicences.'
  return (
    <main className="profile strategy tiva">
      <div className="kicker">Trade in Value Added / OECD TiVA 2026</div>
      <h1>{meta?.areas[code] ?? entry?.name ?? 'Choose an economy'}</h1>
      <p>
        OECD inter-country input-output estimates trace where value was created across industries,
        including services. BACI records direct gross merchandise trade. HS products and ISIC industries
        are different classifications. These figures cannot be added together.
      </p>
      <Guide topic="tiva" />
      <div className="profileTabs">
        <button aria-pressed={!links} onClick={()=>switchTab('history')}>Value added over time</button>
        <button aria-pressed={lens.tab === 'links'} onClick={()=>switchTab('links')}>Industry links · 2024</button>
        <button aria-pressed={exposure} onClick={()=>switchTab('exposure')}>Foreign exposure · 2024</button>
      </div>
      {meta && (
        <div className="tradeTitle">
          <label>
            {links ? "Exporting economy" : "Economy"}
            <select
              aria-label={links ? 'Exporting economy' : 'TiVA economy'}
              value={meta.areas[code] ? code : ''}
              onChange={(e) => choose(entries.find((a) => tivaKey(a) === e.target.value)!.name)}
            >
              <option disabled value="">
                Select economy
              </option>
              {Object.keys(meta.areas)
                .sort((a, b) => meta.areas[a].localeCompare(meta.areas[b]))
                .map((k) => (
                  <option key={k} value={k}>
                    {meta.areas[k]} · {k}
                  </option>
                ))}
            </select>
          </label>
          {!links && <><label>
            Industry · ISIC Rev. 4
            <select aria-label="TiVA industry" value={act} onChange={(e) => setAct(e.target.value)}>
              {['_T', ...Object.keys(meta.activities).filter((k) => k !== '_T')].map((k) => (
                <option key={k} value={k}>
                  {k} · {meta.activities[k]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Year
            <select aria-label="TiVA year" value={year} onChange={(e) => setYear(+e.target.value)}>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label></>}
        </div>
      )}
      {links && meta?.areas[code] && !data.error ? (
        <Industry key={code} code={code} areas={meta.areas} lens={lens} update={update} totals={data.data} />
      ) : index.error || data.error ? (
        <div role="alert">
          OECD snapshot unavailable. <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      ) : !meta || data.loading ? (
        <p role="status">Loading OECD estimates…</p>
      ) : !rows || !current || !origins ? (
        <p>{entry && 'Unavailable for this economy. '}Select one of the 83 OECD reporting economies.</p>
      ) : (
        <>
          <div className="columns">
            <section className="card">
              <h2>
                {meta.activities[act]} · {year}
              </h2>
              <p>OECD TiVA · World counterpart · millions of current USD unless marked %</p>
              <table>
                <thead>
                  <tr>
                    <th>Measure</th>
                    <th>{year} estimate</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((label, i) => (
                    <tr key={label}>
                      <th>{label}</th>
                      <td>{i === 4 && !current[0] ? 'Unavailable' : amount(current[i], i)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                Domestic and foreign content can come from any upstream industry. The share uses gross
                exports of the selected activity. Foreign final demand measures domestic value generated
                in this activity for final use abroad, including indirect links.
              </p>
              {(!current[0] || current.some((n) => n < 0) || current[4] > 100) && (
                <p className="caution">
                  Inspect with care. Model estimates may be negative or exceed 100%. Where gross exports
                  display as zero, the share is withheld because the denominator cannot be verified at
                  published precision.
                </p>
              )}
              <p>
                Components may differ from reported totals. Nexus retains OECD estimates without
                balancing adjustments.
              </p>
              <p>
                Recent years need extra care. OECD extrapolates where national tables lag, so abrupt
                changes in how industries source inputs may be missed.{' '}
                <a href="https://webfs-sti.oecd.org/files/STI-PIE/TIVA/2026/TiVA_2026_Indicators_Guide.pdf#page=43">
                  OECD guide, Annex A (PDF)
                </a>
              </p>
            </section>
            <section className="card history">
              <h2>Historical estimates</h2>
              <div className="controlRow">
                <select
                  aria-label="TiVA indicator"
                  value={field}
                  onChange={(e) => select(+e.target.value)}
                >
                  {fields.map((name, i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <p>
                {meta.measures[field]} · {field === 4 ? '% of gross exports' : 'current USD millions'} ·
                1995–2024
              </p>
              <Chart
                key={code + act + field + year}
                years={years}
                selected={year}
                lines={[
                  {
                    label: code,
                    values: rows.map((row) => (field === 4 && !row[0] ? null : row[field])),
                  },
                ]}
                print={(v) => amount(v, field)}
              />
              <details>
                <summary>Annual values & CSV</summary>
                <table>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        <th>{years[i]}</th>
                        <td>{field === 4 && !r[0] ? 'Unavailable' : amount(r[field], field)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button
                  className="action"
                  onClick={() =>
                    download('tiva-' + code + '-' + act, [
                      [
                        'Area',
                        'Activity',
                        'Year',
                        ...meta.measures.map(
                          (key, i) =>
                            key + (i === 4 ? ' % (blank if gross rounds to zero)' : ' million USD'),
                        ),
                        'Source',
                      ],
                      ...rows.map((row, i) => [
                        code,
                        act,
                        years[i],
                        ...row.slice(0, 4),
                        row[0] ? row[4] : null,
                        citation,
                      ]),
                    ])
                  }
                >
                  Download estimates CSV
                </button>
              </details>
            </section>
          </div>
          <section className="card">
            <h2>Origins of value added in exports</h2>
            {year !== 2024 ? (
              <p>The origin breakdown in this snapshot is available for 2024 only.</p>
            ) : (
              <>
                <p>
                  OECD EXGRVA · 2024 · {meta.areas[code]} · {meta.activities[act]} · millions of current
                  USD. All source industries combined. The 83 named origins include domestic value.
                  Regional residuals are excluded, so rows may not sum to gross exports.
                </p>
                <div className="tableScroll" role="region" aria-label="Value added origins" tabIndex={0}>
                  <table>
                    <thead>
                      <tr>
                        <th>Origin economy</th>
                        <th>USD millions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(origins)
                        .sort((a, b) => b[1] - a[1])
                        .map(([k, n]) => (
                          <tr key={k}>
                            <th>
                              {meta.areas[k]}
                              {code === k ? ' (domestic)' : ''}
                            </th>
                            <td>{amount(n, 0)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <button
                  className="action"
                  onClick={() =>
                    download('tiva-origins-' + code + '-' + act, [
                      [
                        'Year',
                        'Exporting area',
                        'Exporting activity',
                        'Origin area',
                        'Source activity',
                        'EXGRVA million current USD',
                        'Source',
                      ],
                      ...Object.entries(origins).map(([origin, v]) => [
                        2024,
                        code,
                        act,
                        origin,
                        '_T',
                        v,
                        citation.replace(
                          'Principal Indicators levels and shares',
                          'Origin of value added in gross exports',
                        ),
                      ]),
                    ])
                  }
                >
                  Download origins CSV
                </button>
              </>
            )}
          </section>
        </>
      )}
      {!links && <p className="profileFoot">
        OECD (2026), <a href={url}>Trade in Value Added, 2026 edition</a> · OECD Data Explorer ·
        retrieved {meta?.retrieved}. Nexus selection of 10 overlapping activities. Retain acknowledgement
        downstream. <a href="https://www.oecd.org/en/about/terms-conditions.html">OECD terms</a> ·{' '}
        <a href="data/tiva/index.json">Query details</a>. Estimates cannot identify individual firms,
        factories or exact product chains, or predict disruption or GDP losses.
      </p>}
    </main>
  )
}
