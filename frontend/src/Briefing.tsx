import { useEffect, useMemo, useRef, useState } from 'react'
import { checkedBytes, release, useFile, usePeriod, useSeries } from './data'
import { catalog, ProductPicker, readIndex } from './Strategy'
import { metadata, report } from './ValueAdded'
import { loadProducts, type Index } from './products'
import { members } from './commodities'
import { download } from './profile'
import {
  covers,
  decodeBrief,
  economy,
  encodeBrief,
  exportRows,
  history,
  hypothetical,
  limitation,
  number,
  scope,
  standard,
  tivablock,
  trade,
  type Block,
  type Options,
} from './briefModel'
import { decode, valid } from './scenarios'
import type { Graph, Manifest } from './economics'
import './briefing.css'

type Props = {
  code: string
  names: Record<string, string>
  year: number
  meta: Manifest
  lab: string
  config: string
  update: (value: string) => void
  setYear: (y: number) => void
}

function useGoods(index: Index | undefined, codes: string[], year: number, attempt: number) {
  const selection = codes.join(',')
  const key = selection + '/' + attempt
  const [state, set] = useState<{ key: string; graphs?: Graph[] }>()
  useEffect(() => {
    if (!selection || !index) return
    let current = true
    loadProducts(index, selection.split(','), checkedBytes)
      .then((rows) => {
        if (current) set({ key, graphs: rows.map((r) => r.flows) })
      })
      .catch(() => {
        if (current) set({ key })
      })
    return () => {
      current = false
    }
  }, [index, selection, key])
  return {
    data: index && state?.key === key ? state.graphs?.[index.years.indexOf(year)] : undefined,
    error: !!selection && state?.key === key && !state.graphs,
  }
}
function Figures({ b, year }: { b: Block; year: number }) {
  const partners = b.kind === 'partners' || b.kind === 'product'
  const trend = b.kind === 'history'
  return (
    <section className={'briefBlock ' + (b.kind ?? 'overview')}>
      <div className="briefHeading">
        <h2>{b.title}</h2>
        <span>
          {b.by} · {trend ? b.lines[0].year + '–' : ''}
          {year}
        </span>
      </div>
      <p>{b.note}</p>
      <table aria-label={b.title}>
        <thead>
          <tr>
            <th scope="col">{trend ? 'Year' : 'Measure'}</th>
            <th scope="col">{partners ? 'USD or HHI' : 'Value'}</th>
            <th scope="col">{partners ? 'Share' : trend ? '% of GDP' : 'Unit'}</th>
          </tr>
        </thead>
        <tbody>
          {b.lines.map((r, i) => (
            <tr key={i}>
              <th scope="row">{trend ? r.year : r.label}</th>
              <td>{number(r.value, r.unit)}</td>
              <td>
                {partners ? (
                  r.share === undefined ? (
                    '—'
                  ) : (
                    number(r.share, '%')
                  )
                ) : trend ? (
                  r.value !== null && r.value >= 0 ? (
                    <span aria-hidden="true" className="briefBar">
                      <i
                        style={{
                          width:
                            (100 * r.value) / Math.max(1, ...b.lines.map((x) => x.value ?? 0)) +
                            '%',
                        }}
                      />
                    </span>
                  ) : (
                    '—'
                  )
                ) : (
                  r.unit
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Preview({
  blocks,
  code,
  name,
  year,
  url,
  generated,
}: {
  blocks: Block[]
  code: string
  name: string
  year: number
  url: string
  generated: string
}) {
  const count = blocks[0].lines.filter((l) => l.value !== null).length
  const supplier = blocks
    .find((b) => b.kind === 'partners')
    ?.lines.find((r) => r.partner && r.label.startsWith('Supplier') && r.share != null)
  return (
    <div className="briefPaper">
      <div className="briefMast">
        <strong>NEXUS</strong>
        <span>Country briefing · {code}</span>
        <span>Generated {generated} UTC</span>
      </div>
      <div className="briefName">
        <h1>{name}</h1>
        <b>
          <span className="briefYear">Observation year </span>
          {year}
        </b>
      </div>
      <p>
        {supplier && (
          <strong>
            {supplier.label.slice('Supplier · '.length)} supplied {number(supplier.share!, '%')} of
            recorded merchandise imports{year === 2024 ? ' (provisional)' : ''}.{' '}
          </strong>
        )}
        {count} of {blocks[0].lines.length} World Bank indicators available. Figures are rounded for
        display. {limitation}
      </p>
      {blocks.map((b) => (
        <Figures key={b.title} b={b} year={year} />
      ))}
      <section className="briefCredits">
        <h2>Sources and reuse</h2>
        {[...new Set(blocks.map((b) => b.credit))].map((text) => (
          <p key={text}>
            {text.split(/(https?:\/\/\S+)/).map((s, i) =>
              s.startsWith('https:') ? (
                <a key={i} href={s}>
                  {s}
                </a>
              ) : (
                s
              ),
            )}
          </p>
        ))}
        <p>
          Supply Chain Nexus · {name} · {year} · Selected observations and calculations. Keep
          credits and terms with copies. No provider endorsement.{' '}
          <a href="https://github.com/JerfiW/Supply-Chain-Nexus/blob/main/docs/METHODOLOGY.md#country-briefings">
            Methods
          </a>
        </p>
        <p>
          <strong>Reopen with these selections</strong> · <a href={url}>{url}</a>
        </p>
      </section>
    </div>
  )
}

export default function Briefing(p: Props) {
  const options = decodeBrief(p.config)
  if (!options)
    return (
      <main className="profile">
        <div role="alert">
          Invalid report link. Check the economy, year and sections.{' '}
          <button onClick={() => p.update('')}>Return to profile</button>
        </div>
      </main>
    )
  return <Builder {...p} o={options} />
}

function Builder({ o, meta, names, year, code, lab, update, setYear }: Props & { o: Options }) {
  const [attempt, retry] = useState(0)
  const [notice, say] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const set = (patch: Partial<Options>) => update(encodeBrief({ ...o, ...patch }))
  const name = names[code]
  const baci = !!meta.baci.years[year]
  const period = usePeriod(meta, year, attempt, true, false, baci)
  const graph = period.data.graph
  const reporter = !!graph?.imports[code] && !!graph.exports[code]
  const start = o.history ? Math.max(1960, year - 4) : year
  const past = useSeries(meta, start, year, 'wdi', attempt)
  const ti = useFile(o.activity ? 'tiva/index.json' : '', metadata, attempt, release)
  const path = 'tiva/' + code + '.json'
  const hash = ti.data?.files[code]
  const hashes = useMemo(() => ({ files: { [path]: hash ?? '' } }), [path, hash])
  const tivaYear = year >= 1995 && year <= 2024
  const useTiva = !!o.activity && !!hash && tivaYear
  const tv = useFile(useTiva ? path : '', report, attempt, hashes)
  const requested = decode(lab)
  const matches = !!requested && covers(requested, code, year)
  const needProduct = reporter && (!!o.product || o.scenario)
  const dict = useFile(needProduct ? 'hs22.json' : '', catalog, attempt, meta)
  const catalogFile = useFile(needProduct ? 'products/index.json' : '', readIndex, attempt, release)
  const index =
    catalogFile.data?.dictionary === meta.files['hs22.json'] ? catalogFile.data : undefined
  const reporters = Object.keys(graph?.imports ?? {}).filter((k) => k !== 'S19')
  const scenario =
    o.scenario && requested && matches && index && valid(requested, reporters, index)
      ? requested
      : null
  const products = o.product ? members(o.product, o.extra) : []
  const assumed = scenario ? members(scenario.product, scenario.extra) : []
  const same = products.length > 0 && products.join() === assumed.join()
  const goods = useGoods(index, products, year, attempt)
  const separate = useGoods(index, same ? [] : assumed, year, attempt)
  const baseline = same ? goods.data : separate.data
  const problem =
    period.errors.length ||
    past.error ||
    (o.activity && ti.error) ||
    (useTiva && tv.error) ||
    (needProduct &&
      (dict.error ||
        catalogFile.error ||
        (catalogFile.data && !index) ||
        goods.error ||
        separate.error))
  const invalid =
    (!period.loading &&
      !period.errors.length &&
      ((!!o.peer && (!reporter || code === o.peer || !graph?.imports[o.peer])) ||
        (!!o.product && !reporter) ||
        (o.scenario && (!reporter || !matches || (index && !scenario))))) ||
    (ti.data && o.activity && !Object.hasOwn(ti.data.activities, o.activity))
  const pending =
    period.loading ||
    !past.data ||
    (o.activity && !ti.data) ||
    (useTiva && !tv.data) ||
    (needProduct &&
      (!dict.data || !index || (o.product && !goods.data) || (o.scenario && !baseline)))
  const ready = !problem && !invalid && !pending

  const blocks: Block[] = [economy(period.data, code, year)]
  if (o.history && past.data) blocks.push(history(past.data, code))
  if (o.partners) {
    const b = trade(graph, code, names, year, o.peer)
    if (!baci || !reporter)
      b.note =
        'Unavailable. BACI covers 2022–2024 only, with gaps by economy. No substitute year used.'
    blocks.push(b)
  }
  if (o.product && goods.data && dict.data)
    blocks.push(trade(goods.data, code, names, year, '', scope(o.product, o.extra, dict.data)))
  if (o.activity && ti.data) {
    const b = tivablock(
      tv.data?.series[o.activity]?.[year - 1995],
      (o.activity === '_T' ? '' : o.activity + ' · ') + ti.data.activities[o.activity],
      year,
    )
    if (!useTiva)
      b.note =
        'Unavailable for this economy or year. The OECD selection covers 83 economies in 1995–2024.'
    blocks.push(b)
  }
  if (scenario && baseline && dict.data)
    blocks.push(hypothetical(scenario, baseline, reporters, code, names, dict.data))

  const params = new URLSearchParams({
    area: name,
    profile: '1',
    observation: String(year),
    brief: encodeBrief(o),
  })
  if (o.scenario) params.set('case', lab)
  const url = location.origin + location.pathname + '?' + params
  const generated = new Date().toISOString().slice(0, 10)
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [name])
  useEffect(() => {
    const old = document.title
    document.title = 'Nexus · ' + name + ' · ' + year + ' country briefing'
    return () => {
      document.title = old
    }
  }, [name, year])
  useEffect(() => say(''), [url])
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      say('Briefing link copied.')
    } catch {
      say('Copy the link under Sources and reuse.')
    }
  }
  return (
    <main className="profile strategy briefing">
      <div className="briefControls">
        <button className="back" onClick={() => update('')}>
          ← Back to profile
        </button>
        <h2 ref={heading} tabIndex={-1}>
          Build your briefing
        </h2>
        <p>
          {name} · Preview updates as you choose sections. Use your browser’s print dialog to save
          as PDF. Turn off browser headers and footers for a clean copy.
        </p>
        <div className="briefChoices">
          <label>
            Briefing year
            <select
              value={year}
              onChange={(e) => {
                const y = +e.target.value
                setYear(y)
                set({
                  scenario: false,
                  ...(!meta.baci.years[y] ? { peer: '', product: '', extra: '' } : {}),
                })
              }}
            >
              {Object.keys(meta.wdi.coverage)
                .reverse()
                .map((y) => (
                  <option key={y}>{y}</option>
                ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={o.history}
              onChange={(e) => set({ history: e.target.checked })}
            />
            Five-year trend
          </label>
          <label>
            <input
              type="checkbox"
              checked={o.partners}
              onChange={(e) => set({ partners: e.target.checked, peer: '' })}
            />
            Trading partners
          </label>
          <label>
            <input
              type="checkbox"
              disabled={!reporter && !o.product}
              checked={!!o.product}
              onChange={(e) => set({ product: e.target.checked ? '850760' : '', extra: '' })}
            />
            Strategic product
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!o.activity}
              onChange={(e) => set({ activity: e.target.checked ? '_T' : '' })}
            />
            OECD TiVA
          </label>
          <label>
            <input
              type="checkbox"
              checked={o.scenario}
              disabled={!o.scenario && (!matches || !reporter)}
              onChange={(e) => set({ scenario: e.target.checked })}
            />
            Lab scenario
          </label>
        </div>
        <div className="briefFilters">
          {o.partners && reporter && (
            <label>
              Additional partner
              <select value={o.peer} onChange={(e) => set({ peer: e.target.value })}>
                <option value="">Top partners only</option>
                {Object.keys(graph!.imports)
                  .filter((k) => k !== code)
                  .sort((a, b) => names[a].localeCompare(names[b]))
                  .map((k) => (
                    <option value={k} key={k}>
                      {names[k]} · {k}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {o.activity && ti.data && hash && tivaYear && (
            <label>
              TiVA activity
              <select value={o.activity} onChange={(e) => set({ activity: e.target.value })}>
                {Object.entries(ti.data.activities).map(([k, n]) => (
                  <option value={k} key={k}>
                    {k} · {n}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {o.product && index && dict.data && (
          <ProductPicker
            index={index}
            dict={dict.data}
            product={o.product}
            extra={o.extra}
            set={set}
          />
        )}
        {!reporter && !period.loading && (
          <p>Product and partner data require a BACI economy and a year from 2022 to 2024.</p>
        )}
        <p>
          {matches
            ? 'Include the current hypothetical scenario for this economy only. Changing year clears the scenario.'
            : 'For a scenario, configure it in Scenario Laboratory and open the affected economy’s profile for the same year.'}
        </p>
        <div className="controlRow">
          <button className="action" disabled={!ready} onClick={() => window.print()}>
            Print / Save PDF
          </button>
          <button
            className="action"
            disabled={!ready}
            onClick={() =>
              download(
                'briefing-' + code + '-' + year,
                exportRows(blocks, name, code, generated, url, lab),
              )
            }
          >
            Download briefing CSV ↓
          </button>
          <button className="action" disabled={!ready} onClick={copy}>
            Copy briefing link
          </button>
          <span role="status">{notice}</span>
        </div>
      </div>
      {problem ? (
        <div role="alert">
          Could not verify all selected files. Retry or remove the affected section.{' '}
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      ) : invalid ? (
        <div role="alert">
          These selections do not match the economy, year or available data.{' '}
          <button onClick={() => update(encodeBrief(standard))}>Reset briefing</button>
        </div>
      ) : pending ? (
        <p role="status">Preparing verified figures…</p>
      ) : (
        <Preview {...{ blocks, name, code, year, url, generated }} />
      )}
    </main>
  )
}
