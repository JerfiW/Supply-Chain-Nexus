import { useMemo, useState } from 'react'
import Guide from './Guide'
import { release, useFile } from './data'
import { catalog, ProductPicker, readIndex } from './Strategy'
import { baskets, classification, members, scopeLabel } from './commodities'
import { download } from './profile'
import { baciLabel } from './Panel'
import {
  columns,
  decode,
  example,
  modes,
  reportRows,
  sideOf,
  valid,
  type Scenario,
} from './scenarios'
import { useScenario } from './useScenario'
import { Comparison, Exposure, Results, money, scopeName } from './ScenarioResults'
import type { Entry } from './geography'
import type { Manifest } from './economics'
import type { Index } from './products'

export type Context = {
  entries: Entry[]
  names: Record<string, string>
  navigate: (code: string, s: Scenario, research: 'profile' | 'supply' | 'suppliers') => void
}
type Props = Context & {
  meta: Manifest
  raw: string
  saved: string
  pin: (link: string) => void
  update: (s: Scenario) => void
  notice: string
}

export default function Laboratory(p: Props) {
  const [attempt, retry] = useState(0)
  const dict = useFile('hs22.json', catalog, attempt, p.meta)
  const data = useFile('products/index.json', readIndex, attempt, release)
  const reporters = useMemo(
    () => p.entries.filter((e) => e.ref?.baci && e.code !== 'MYT').map((e) => e.code!),
    [p.entries],
  )
  const saved = useMemo(() => p.saved ? decode(p.saved) : null, [p.saved])
  if (dict.loading || data.loading)
    return <main role="status">Loading the BACI product directory…</main>
  if (
    !dict.data ||
    !data.data ||
    data.data.dictionary !== p.meta.files['hs22.json'] ||
    !data.data.years.every((y) => p.meta.baci.years[y])
  )
    return (
      <main>
        <div role="alert">
          Product directory unavailable or inconsistent.
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      </main>
    )
  const s = decode(p.raw)
  if (
    !s ||
    !valid(s, reporters, data.data) ||
    (p.saved && (!saved || !valid(saved, reporters, data.data)))
  ) {
    return (
      <main className="profile">
        <div className="card" role="alert">
          This scenario link contains an unavailable economy, year, product or invalid assumption.
          No simulation was run.
          <button
            className="action"
            onClick={() => {
              p.pin('')
              p.update(example)
            }}
          >
            Load example
          </button>
        </div>
      </main>
    )
  }
  return (
    <Workspace
      {...p}
      s={s}
      other={saved}
      reporters={reporters}
      index={data.data}
      dict={dict.data}
    />
  )
}

function Economies({
  label,
  ids,
  options,
  names,
  change,
  multiple,
}: {
  label: string
  ids: string[]
  options: string[]
  names: Context['names']
  multiple: boolean
  change: (keys: string[]) => void
}) {
  // Numeric assumptions don't change the country menus.
  const available = options.filter(k => !ids.includes(k)).join(',')
  const choices = useMemo(() => available ? available.split(',').map(k => (
    <option key={k} value={k}>{names[k]} · {k}</option>
  )) : [], [available, names])
  return (
    <div className="labPeople">
      <label>
        {label}
        <select value={ids[0]} onChange={(e) => change([e.target.value, ...ids.slice(1)])}>
          <option value={ids[0]}>{names[ids[0]]} · {ids[0]}</option>
          {choices}
        </select>
      </label>
      {multiple && (
        <>
          <label>
            <span className="sr">Add {label.toLowerCase()}</span>
            <select value="" onChange={(e) => change([...ids, e.target.value])}>
              <option value="" disabled>
                + Add another
              </option>
              {choices}
            </select>
          </label>
          {ids.slice(1).map((k) => (
            <button
              className="labChip"
              key={k}
              aria-label={'Remove ' + names[k]}
              onClick={() => change(ids.filter((id) => id !== k))}
            >
              {names[k]} ×
            </button>
          ))}
        </>
      )}
    </div>
  )
}
function Slider({
  label,
  value,
  onChange,
  months = false,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  months?: boolean
}) {
  const text = value + (months ? (value === 1 ? ' month' : ' months') : '%')
  return (
    <label className="labSlider">
      <span className="between">
        {label}
        <b key={months ? "months" : value} className={months ? undefined : "labValue"}>{text}</b>
      </span>
      <input
        type="range"
        min={months ? 1 : 0}
        max={months ? 12 : 100}
        step={1}
        aria-label={label}
        aria-valuetext={text}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  )
}

function Workspace(
  p: Props & {
    s: Scenario
    other: Scenario | null
    reporters: string[]
    index: Index
    dict: Record<string, string>
  },
) {
  const { s, other, reporters, index, dict, names, update, pin } = p
  const [attempt, retry] = useState(0)
  const [pickerOpened, openPicker] = useState(false)
  const [copied, copy] = useState('')
  const [message, explain] = useState('')
  const current = useScenario(s, index, reporters, attempt)
  const before = useScenario(other, index, reporters, attempt)
  const result = current.result
  const prior = before.result
  const pair = s.mode === 'pair',
    demand = s.mode === 'demand'
  const set = (patch: Partial<Scenario>) => {
    const next = { ...s, ...patch }
    if (
      !next.all &&
      next.targets.length === 1 &&
      next.peers.length === 1 &&
      next.targets[0] === next.peers[0]
    ) {
      explain('Selection unchanged. The only reporter and only partner must be different.')
      return
    }
    explain('')
    update(next)
  }
  const codes = members(s.product, s.extra)
  const key = p.raw + '|' + p.saved
  function mode(next: Scenario['mode']) {
    if (next !== 'pair') return set({ mode: next })
    const first = s.targets[0]
    const peer = s.peers.find((k) => k !== 'S19' && k !== first)
    if (!peer) return
    set({ mode: next, all: false, peers: [peer], targets: [first], direction: 'both' })
  }
  function exportCases() {
    if (!result || (other && !prior)) return
    download('scenarios-' + s.year, [
      columns,
      ...(other && prior ? reportRows(other, prior, 'A') : []),
      ...reportRows(s, result, other ? 'B' : 'Current'),
    ])
  }
  const canPair = s.peers.some((k) => k !== 'S19' && k !== s.targets[0])
  return (
    <main className="profile strategy lab">
      <div className="between labTitle">
        <div>
          <div className="kicker">Hypothetical · Direct trade exposure</div>
          <h1>Scenario Laboratory</h1>
        </div>
        <div className="labActions">
          <button
            onClick={() => {
              pin('')
              update(example)
            }}
          >
            Reset example
          </button>
          <button className="action" disabled={!result} onClick={() => pin(p.raw)}>
            {other ? 'Replace A with B' : 'Pin for comparison'}
          </button>
          <button
            className="action"
            disabled={!result || (!!other && !prior)}
            onClick={exportCases}
          >
            Download CSV ↓
          </button>
          <button
            className="action"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href)
                copy(key)
              } catch {
                copy('manual')
              }
            }}
          >
            Copy link
          </button>
        </div>
      </div>
      <Guide topic="lab" />
      <span role="status">
        {copied === key
          ? 'Scenario link copied.'
          : copied === 'manual'
            ? 'Copy the scenario URL from your address bar.'
            : ''}
      </span>
      {p.notice && (
        <p className="caution" role="alert">
          {p.notice}
        </p>
      )}
      {other && (
        <div className="labPinned">
          Scenario A pinned. Edit the controls for B.{' '}
          <a
            href="#comparison"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('comparison')?.scrollIntoView()
            }}
          >
            View comparison ↓
          </a>{' '}
          <button onClick={() => pin('')}>Clear comparison</button>
        </div>
      )}
      <details className="card labProduct" onToggle={e => {
        if (e.currentTarget.open) openPicker(true)
      }}>
        <summary>
          <span>HS22 · {scopeName(s, dict)}</span>
          <b>Change product</b>
        </summary>
        {pickerOpened && <ProductPicker index={index} dict={dict} product={s.product} extra={s.extra} set={set} />}
        <p>
          {codes.length} distinct codes · Shared products counted once · Nexus groups v
          {classification}
        </p>
        {[s.product, s.extra]
          .filter((k) => baskets[k])
          .map((k) => (
            <p key={k}>
              {baskets[k].title} · {baskets[k].scope}
            </p>
          ))}
        {codes.map((k) => (
          <p key={k}>{scopeLabel(k, dict)}</p>
        ))}
      </details>
      <div className="labGrid">
        <section className="card labForm" aria-label="Scenario assumptions">
          <div className="labFields">
            <label>
              Scenario type
              <select value={s.mode} onChange={(e) => mode(e.target.value as Scenario['mode'])}>
                {Object.entries(modes).map(([k, v]) => (
                  <option key={k} value={k} disabled={k === 'pair' && !canPair}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Baseline year
              <select value={s.year} onChange={(e) => set({ year: +e.target.value })}>
                {index.years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                    {y === 2024 ? ' provisional' : ''}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="labFields">
            <Economies
              label={pair ? 'Economy A' : demand ? 'Destination' : 'Supplier'}
              ids={s.peers}
              options={(pair ? reporters : [...reporters, 'S19']).filter(
                (k) => s.all || k !== s.targets[0] || s.targets.length > 1 || s.peers.length > 1,
              )}
              names={names}
              multiple={!pair}
              change={(peers) => set({ peers })}
            />
            {s.all ? (
              <label>
                {demand ? 'Exporters' : 'Importers'}
                <select value="*" onChange={(e) => set({ all: false, targets: [e.target.value] })}>
                  <option value="*">All {reporters.length} reporters</option>
                  {reporters
                    .filter((k) => s.peers.length > 1 || k !== s.peers[0])
                    .map((k) => (
                      <option key={k} value={k}>
                        {names[k]} · {k}
                      </option>
                    ))}
                </select>
              </label>
            ) : (
              <Economies
                label={pair ? 'Economy B' : demand ? 'Exporter' : 'Importer'}
                ids={s.targets}
                options={reporters.filter((k) => s.peers.length > 1 || k !== s.peers[0])}
                names={names}
                multiple={!pair}
                change={(targets) => set({ targets })}
              />
            )}
          </div>
          {pair ? (
            <label>
              Bilateral direction
              <select
                value={s.direction}
                onChange={(e) => set({ direction: e.target.value as Scenario['direction'] })}
              >
                <option value="both">Both directions</option>
                <option value="forward">
                  {names[s.peers[0]]} → {names[s.targets[0]]}
                </option>
                <option value="reverse">
                  {names[s.targets[0]]} → {names[s.peers[0]]}
                </option>
              </select>
            </label>
          ) : (
            !s.all && (
              <button className="labAll" onClick={() => set({ all: true })}>
                Include all {demand ? 'exporters' : 'importers'} →
              </button>
            )
          )}
          {!canPair && <p>For bilateral mode select a named, distinct partner.</p>}
          {message && (
            <p role="alert" className="caution">
              {message}
            </p>
          )}
          {!pair && (s.peers.length > 1 || s.targets.length > 1 || s.all) && (
            <p>Bilateral mode uses the first distinct named pair. Self-links are excluded.</p>
          )}
          {result && (
            <div className="quickResult" aria-hidden="true">
              Simulated shortfall · {s.months} mo
              <strong>{money(result.net)}{result.net !== null && ' USD'}</strong>
            </div>
          )}
          <Slider
            label="Disruption severity"
            value={s.severity}
            onChange={(severity) => set({ severity })}
          />
          <Slider
            label="Assumed recovery"
            value={s.recovery}
            onChange={(recovery) => set({ recovery })}
          />
          <Slider label="Duration" value={s.months} months onChange={(months) => set({ months })} />
          <p>
            Recovery applies only to disrupted {demand ? 'sales' : 'supply'}. Short periods assume
            even monthly trade. Seasonality can change actual flows.
          </p>
          <p>
            Other flows stay fixed. This exercise does not estimate price changes, production or
            economic losses.
          </p>
        </section>
        {current.error ? (
          <Failure retry={() => retry(attempt + 1)} />
        ) : !result ? (
          <p role="status">Loading recorded trade…</p>
        ) : (
          <Results s={s} result={result} names={names} />
        )}
      </div>
      {other && (
        <div id="comparison">
          {before.error ? (
            <Failure retry={() => retry(attempt + 1)} />
          ) : prior && result ? (
            <Comparison
              {...{ s, other, prior, result, names, dict }}
              swap={() => {
                pin(p.raw)
                update(other)
              }}
            />
          ) : (
            <p role="status">Waiting for both verified baselines.</p>
          )}
        </div>
      )}
      {result && <Exposure {...p} result={result} />}
      <details className="card labNotes">
        <summary>How the calculation works &amp; limitations</summary>
        <p>
          Annual affected trade sums recorded seller → buyer flows in the selected codes once each.
          The reference is all recorded {sideOf(s)} of those products for the exposed economies,
          including residual trade. Bilateral mode counts each direction against its buyer’s
          imports.
        </p>
        <p>
          Scale both amounts by months / 12. Gross disruption = period affected trade × severity.
          Subtract gross disruption × recovery. Divide the remaining shortfall by the period
          reference. Group percentages use sums. Only recorded values contribute. A missing link
          does not establish independence.
        </p>
        <p>
          Other flows stay fixed. No redistribution, inventories, prices, production responses,
          indirect propagation or OECD TiVA estimates enter this model. It cannot predict GDP,
          employment, inflation or welfare effects.
        </p>
      </details>
      <p className="profileFoot">
        {baciLabel(s.year)} · HS22 V202601 · Updated 30 January 2026 · Current USD · Historical
        merchandise records. Hypothetical results, not a forecast.{' '}
        <a href="https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37">
          CEPII source
        </a>{' '}
        · Natural Earth geography
      </p>
    </main>
  )
}
function Failure({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="card">
      Could not verify this product baseline. No results calculated.
      <button className="action" onClick={retry}>
        Retry
      </button>
    </div>
  )
}
