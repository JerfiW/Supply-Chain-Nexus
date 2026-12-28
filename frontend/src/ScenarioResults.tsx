import { useState } from 'react'
import type { Context } from './Laboratory'
import { World } from './World'
import { baciLabel } from './Panel'
import { compact, exact, type Value } from './economics'
import { baskets } from './commodities'
import { download } from './profile'
import { feature } from './usage'
import {
  sensitivity,
  encode,
  modes,
  sideOf,
  type Amounts,
  type Report,
  type Row,
  type Scenario,
} from './scenarios'

type Names = Context['names']
type Props = { s: Scenario; result: Report; names: Names }
export const money = (v: Value) => (v === null ? 'Unavailable' : v > 0 && v < 0.01 ? '<0.01' : exact(v))
const pct = (v: Value) =>
  v === null ? 'Unavailable' : v > 0 && v < 0.01 ? '<0.01%' : v.toFixed(2) + '%'
const list = (keys: string[], names: Names) => keys.map((k) => names[k]).join(', ')
export const scopeName = (s: Scenario, dict: Names) =>
  [s.product, s.extra]
    .filter(Boolean)
    .map((k) => baskets[k]?.title ?? k + ' · ' + dict[k])
    .join(' + ')
function route(s: Scenario, names: Names) {
  const peers = list(s.peers, names)
  const reporters = s.all
    ? s.mode === 'demand'
      ? 'All exporters'
      : 'All importers'
    : list(s.targets, names)
  if (s.mode === 'pair' && s.direction === 'both') return peers + ' ↔ ' + reporters
  return s.mode === 'demand' || (s.mode === 'pair' && s.direction === 'reverse')
    ? reporters + ' → ' + peers
    : peers + ' → ' + reporters
}
const metrics = [
  ['Annual affected trade', 'annual'],
  ['Annual reference', 'total'],
  ['Period affected trade', 'affected'],
  ['Period reference', 'reference'],
  ['Gross disruption', 'gross'],
  ['Assumed recovery', 'recovered'],
  ['Direct shortfall', 'net'],
  ['Remaining trade', 'remaining'],
] as const
export function Results({ s, result: r, names }: Props) {
  const side = sideOf(s)
  const rates = sensitivity(s, r.annual, r.total)
  const n = r.rows.filter((row) => row.total === null).length
  const absent = r.rows.reduce(
    (x, row) => x + row.partners.filter((k) => k !== row.code).length - row.links,
    0,
  )
  return (
    <section className="card labSummary" aria-label="Scenario results">
      <div className="kicker">{baciLabel(s.year)} · Current USD</div>
      <h2>{route(s, names)}</h2>
      <p>
        Observed annual flow <b data-testid="annual">{money(r.annual)}</b> · Total relevant {side}{' '}
        <b>{money(r.total)}</b>
      </p>
      <div className="labHeadline" role="status">
        <div>Simulated direct shortfall · {s.months} mo</div>
        <strong data-testid="net">
          {money(r.net)}
          {r.net !== null && ' USD'}
        </strong>
        <div>
          <b data-testid="percent">{pct(r.percent)}</b> of period {side} in scope
        </div>
      </div>
      {r.net !== null && !!r.reference && (
        <div className="labStory">
          <div>Share of period {side} · rounded</div>
          <div className="labTrack" aria-hidden="true">
            <i style={{ width: (100 * (r.reference - r.gross!)) / r.reference + '%' }} />
            <i style={{ width: (100 * r.recovered!) / r.reference + '%' }} />
            <i style={{ width: r.percent + '%' }} />
          </div>
          <div className="between">
            <span>Uninterrupted <b>{pct(100 * (r.reference - r.gross!) / r.reference)}</b></span>
            <span>Recovered <b>{pct(100 * r.recovered! / r.reference)}</b></span>
            <span>Shortfall <b>{pct(r.percent)}</b></span>
          </div>
        </div>
      )}
      <dl>
        {metrics.slice(2).map(([label, k]) => (
          <div className="between" key={k}>
            <dt>{k === 'reference' ? 'All relevant ' + side + ' · period' : label}</dt>
            <dd data-testid={'result-' + k}>{money(r[k])}</dd>
          </div>
        ))}
      </dl>
      <p>
        Reference includes all recorded partners, including residuals.{' '}
        {s.months < 12 && 'Both annual values are scaled by ' + s.months + '/12.'}
      </p>
      <details
        className="sensitivity"
        onToggle={(e) => {
          if (e.currentTarget.open) feature('recovery-table')
        }}
      >
        <summary>Recovery sensitivity</summary>
        <p>
          {route(s, names)} · {baciLabel(s.year)} ·{' '}
          {[s.product, s.extra]
            .filter(Boolean)
            .map((k) => baskets[k]?.title ?? 'HS22 ' + k)
            .join(' + ')}{' '}
          · {s.severity}% severity · {s.months} months
        </p>
        <p>
          Keep the shock fixed. Direct shortfall equals disrupted trade × (1 − recovery fraction).
          The last column uses all relevant period {side}. These are hypothetical assumptions, not
          probabilities or forecasts of economic losses.
        </p>
        <table aria-label="Recovery sensitivity">
          <thead>
            <tr>
              <th>Recovery</th>
              <th>Shortfall USD</th>
              <th>% of total</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((x) => (
              <tr key={x.recovery}>
                <th scope="row">
                  {x.recovery}%{x.recovery === s.recovery ? ' · selected' : ''}
                </th>
                <td>{money(x.net)}</td>
                <td>{pct(x.percent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          className="action"
          onClick={() =>
            download('recovery-' + s.year, [
              [
                'Source',
                'Selected scenario',
                'Flow',
                'Hypothetical recovery %',
                'Period reference USD',
                'Gross disruption USD',
                'Direct shortfall USD',
                '% of reference',
              ],
              ...rates.map((x) => [
                baciLabel(s.year) + ' HS22 V202601 updated 2026-01-30',
                encode(s),
                route(s, names),
                x.recovery,
                x.reference,
                x.gross,
                x.net,
                x.percent,
              ]),
            ])
          }
        >
          Download sensitivity CSV ↓
        </button>
      </details>
      {(n > 0 || absent > 0) && (
        <p className="caution">
          {n} without a reference total · {absent} selected links without records. Sums use
          available flows only. Missing records do not prove zero trade.
        </p>
      )}
    </section>
  )
}

export function Comparison({
  s,
  result,
  other,
  prior,
  names,
  dict,
  swap,
}: Props & {
  other: Scenario
  prior: Report
  dict: Names
  swap: () => void
}) {
  function values(x: Scenario, r: Report) {
    return [
      modes[x.mode],
      route(x, names),
      scopeName(x, dict),
      baciLabel(x.year),
      x.severity + '% / ' + x.recovery + '%',
      x.months + ' mo',
      'All relevant ' + sideOf(x),
      ...metrics.map(([, k]) => money(r[k])),
      pct(r.percent),
    ]
  }
  const a = values(other, prior),
    b = values(s, result)
  return (
    <section className="card labCompare">
      <div className="between">
        <h2>Compare scenarios</h2>
        <button className="action" onClick={swap}>
          Swap A and B
        </button>
      </div>
      <p>
        Current USD. Each case uses its own year, flow direction, period and denominator.
        Highlighted rows differ. Different baselines or durations prevent a like-for-like
        comparison.
      </p>
      <table>
        <thead>
          <tr>
            <th>Measure</th>
            <th>A · Pinned</th>
            <th>B · Current</th>
          </tr>
        </thead>
        <tbody>
          {[
            'Scenario',
            'Seller → Buyer',
            'Product',
            'Source year',
            'Severity / recovery',
            'Duration',
            'Reference',
            ...metrics.map(([l]) => l),
            'Relative shortfall',
          ].map((label, i) => (
            <tr key={label} className={a[i] === b[i] ? '' : 'labDifferent'}>
              <th>{label}</th>
              <td>{a[i]}</td>
              <td>{b[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

const legend = [
  ['#3f5267', 'Unavailable'],
  ['#786589', 'No recorded link'],
  ['#247586', 'Zero shortfall'],
  ['#62d6c4', '>0 to 5%'],
  ['#ffdd90', '>5 to 20%'],
  ['#f2935b', '>20 to 50%'],
  ['#d9574c', '>50%'],
]
function state(row?: Row) {
  if (!row?.total) return 0
  if (row.percent === null) return 1
  const n = row.percent
  return n === 0 ? 2 : n <= 5 ? 3 : n <= 20 ? 4 : n <= 50 ? 5 : 6
}
export function Exposure({
  s,
  result: r,
  entries,
  names,
  navigate,
  dict,
}: Props & Context & { dict: Names }) {
  const [metric, rank] = useState<'net' | 'percent'>('net')
  const [limit, count] = useState(5)
  const [reset, refresh] = useState(0)
  const [inspection, inspect] = useState({ scope: '', code: '' })
  const scope = [s.mode, s.targets.join(','), s.peers.join(','), s.all, s.direction].join('/')
  const byCode = new Map(r.world.map((row) => [row.code, row]))
  const first = r.rows[0].code
  const selected =
    inspection.scope === scope && byCode.has(inspection.code) ? inspection.code : first
  const row = byCode.get(selected)!
  const colors: Names = {},
    hints: Names = {}
  for (const e of entries) {
    const record = byCode.get(e.code ?? '')
    const level = state(record)
    colors[e.name] = legend[level][0]
    hints[e.name] =
      record && record.net !== null
        ? pct(record.percent) + ' · ' + money(record.net) + ' USD'
        : !record && s.mode === 'pair'
          ? 'Outside scenario'
          : legend[level][1]
  }
  const ordered = r.world
    .filter((v) => v.net !== null)
    .sort((a, b) => b[metric]! - a[metric]! || a.code.localeCompare(b.code))
  const top = ordered[0]?.[metric] ?? 0
  const side = sideOf(s)
  const pair = s.mode === 'pair'
  const e = entries.find((e) => e.code === selected)
  const show = (code: string) => inspect({ scope, code })
  return (
    <>
      <Breakdowns {...{ s, result: r, dict, names }} />
      <div className="labCaption">
        <h2>{pair ? 'Bilateral shortfalls' : 'Exposure across economies'}</h2>
        <p>
          {pair
            ? 'Each selected direction uses the buyer’s imports. Other areas are outside the scenario.'
            : 'What if ' +
              list(s.peers, names) +
              (s.mode === 'demand'
                ? ' cut purchases from every exporter?'
                : ' restricted sales to every importer?')}{' '}
          {!s.all && !pair && 'This worldwide comparison extends beyond the selection above. '}
          Colours show the shortfall as a percentage of each economy’s relevant {side}.
        </p>
      </div>
      <div className="columns marketSplit">
        <section className="mapArea productMap" aria-label="Scenario map">
          <div className="controlRow">
            <b>Direct shortfall · %</b>
          </div>
          <World
            selected={e}
            colors={colors}
            hints={hints}
            arcs={[]}
            resetId={reset}
            reset={() => refresh((n) => n + 1)}
            caption={'Hypothetical · ' + baciLabel(s.year) + ' · ' + s.months + ' mo'}
            choose={(name) => {
              const code = entries.find((a) => a.name === name)?.code
              if (code && byCode.has(code)) show(code)
            }}
          />
          <div className="labLegend">
            {legend.map(([color, label], i) => (
              <span key={label}>
                <i style={{ background: color }} />
                {pair && i === 0 ? 'Outside / unavailable' : label}
              </span>
            ))}
          </div>
        </section>
        <section className="card labRanks">
          <h2>Most exposed {side === 'imports' ? 'importers' : 'exporters'}</h2>
          <div className="controlRow">
            <select
              aria-label="Rank exposure by"
              value={metric}
              onChange={(e) => rank(e.target.value as typeof metric)}
            >
              <option value="net">Shortfall · USD</option>
              <option value="percent">Shortfall · %</option>
            </select>
            <select
              aria-label="Economies shown"
              value={limit}
              onChange={(e) => count(+e.target.value)}
            >
              {[5, 10, 20, 225].map((n) => (
                <option value={n} key={n}>
                  {n === 225 ? 'All' : 'Top ' + n}
                </option>
              ))}
            </select>
          </div>
          {ordered.length ? (
            <div className="ranked">
              {ordered.slice(0, limit).map((item) => (
                <button
                  key={item.code}
                  className="barRow"
                  aria-pressed={selected === item.code}
                  onClick={() => show(item.code)}
                >
                  <span>{names[item.code]}</span>
                  <span>
                    {item.net !== null && item.net > 0 && item.net < 0.01
                      ? '<$0.01'
                      : compact(item.net)}
                  </span>
                  <b>{pct(item.percent)}</b>
                  <i style={{ width: (top ? (item[metric]! / top) * 100 : 0) + '%' }} />
                </button>
              ))}
            </div>
          ) : (
            <p>No recorded links for this selection.</p>
          )}
          <p>
            {ordered.length} with a recorded link. Bars scale to the largest displayed measure.
            Small totals can produce high percentages.
          </p>
        </section>
      </div>
      <section className="card labInspect">
        <label>
          Inspect economy
          <select value={selected} onChange={(e) => show(e.target.value)}>
            {r.world.map((o) => (
              <option key={o.code} value={o.code}>
                {names[o.code]} · {o.code}
              </option>
            ))}
          </select>
        </label>
        <div>
          <b>
            {names[selected]} · {row.percent === null ? legend[state(row)][1] : pct(row.percent)}
          </b>
          <p>
            Period shortfall {money(row.net)} USD · Period {side} {money(row.reference)} USD
            {!e?.region && ' · No separate polygon'}
          </p>
        </div>
        <div className="labActions">
          <button className="action" onClick={() => navigate(selected, s, 'profile')}>
            Country profile ↗
          </button>
          {row.partners.some((k) => k !== selected) && (
            <button className="action" onClick={() => navigate(selected, s, 'supply')}>
              Supply chains ↗
            </button>
          )}
          {side === 'imports' && (
            <button className="action" onClick={() => navigate(selected, s, 'suppliers')}>
              Possible suppliers ↗
            </button>
          )}
        </div>
      </section>
      <p>
        Map and ranking selections inspect an economy without changing your scenario. Recorded
        exporters are research leads. They do not establish spare capacity, feasibility or
        willingness to supply. They never set recovery.
      </p>
    </>
  )
}

function Breakdowns({ s, result: r, names, dict }: Props & { dict: Names }) {
  const pair = s.mode === 'pair'
  const cells = (v: Amounts) =>
    [v.annual, v.affected, v.reference, v.gross, v.recovered, v.net].map((x, i) => (
      <td key={i}>{money(x)}</td>
    ))
  return (
    <section className="card labBreak">
      <h2>
        {pair ? 'Both economies · Selected flows' : 'Selected economies'} &amp; product breakdown
      </h2>
      <p>
        Current USD · {baciLabel(s.year)} · {s.months} mo · Reference includes all relevant{' '}
        {sideOf(s)}. Each share divides the shortfall by that row’s period reference. Economy and
        product rows split the same total in different ways. Do not add the two sections.
      </p>
      <div className="tableScroll" tabIndex={0} role="region" aria-label="Direct exposure details">
        <table>
          <thead>
            <tr>
              {[
                pair ? 'Seller → Buyer' : 'Economy',
                'Annual affected',
                'Period affected',
                'Period reference',
                'Gross',
                'Recovered',
                'Shortfall',
                'Share',
              ].map((l) => (
                <th key={l}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.rows.map((o) => (
              <tr key={o.code}>
                <th>
                  {pair ? names[o.partners[0]] + ' → ' : ''}
                  {names[o.code]}
                </th>
                {cells(o)}
                <td>{pct(o.percent)}</td>
              </tr>
            ))}
          </tbody>
          <tbody>
            <tr>
              <th colSpan={8}>HS22 · Unique products across selected flows</th>
            </tr>
            {r.breakdown.map((o) => (
              <tr key={o.code}>
                <th>
                  <details>
                    <summary>{o.code}</summary>
                    <p>{dict[o.code]}</p>
                  </details>
                </th>
                {cells(o)}
                <td>{pct(o.percent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LinkDetails result={r} s={s} names={names} />
    </section>
  )
}

function LinkDetails({ result: r, s, names }: Props) {
  const [limit, more] = useState(25)
  const rows = r.links.slice(0, limit)
  return (
    <details className="labLinks">
      <summary>Inspect seller → buyer links ({r.links.length})</summary>
      <p>
        Each annual share uses the {s.mode === 'demand' ? 'seller’s exports' : 'buyer’s imports'} of
        this selection across all partners. Each shortfall is that link’s contribution. Blank CSV
        cells and unavailable amounts indicate missing records.
      </p>
      <div className="tableScroll" role="region" aria-label="Selected trade links" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Seller → Buyer</th>
              <th>Annual USD</th>
              <th>Annual share</th>
              <th>Period shortfall USD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.seller + r.buyer}>
                <th>
                  {names[r.seller]} → {names[r.buyer]}
                </th>
                <td>{money(r.annual)}</td>
                <td>{pct(r.annual === null || !r.total ? null : (100 * r.annual) / r.total)}</td>
                <td>{money(r.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length < r.links.length && (
        <button className="action" onClick={() => more(limit + 25)}>
          Show more links
        </button>
      )}
    </details>
  )
}
