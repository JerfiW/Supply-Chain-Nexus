import { useEffect, useState } from 'react'
import {
  analyse,
  blocRows,
  common,
  custom,
  directions,
  presets,
  roster,
  scope,
  version,
  type Choice,
  type Group,
} from './blocs'
import { checkedBytes, release, useFile, usePeriod } from './data'
import {
  compact,
  exact,
  missing,
  scale,
  share,
  type Graph,
  type Manifest,
  type Value,
} from './economics'
import type { Entry } from './geography'
import { bacYears, baciCredit, download } from './profile'
import { baskets, classification, members } from './commodities'
import { loadProducts } from './products'
import { catalog, ProductPicker, readIndex } from './Strategy'
import { World } from './World'
import './blocs.css'

type Props = {
  c: Choice
  update: (c: Choice) => void
  meta: Manifest
  names: Record<string, string>
  entries: Entry[]
  entry?: Entry
  choose: (name: string) => void
  profile: (name: string) => void
}
const options = Object.entries(presets).map(([k, p]) => (
  <option key={k} value={k}>
    {p.title}
  </option>
))
const percent = (n: Value) =>
  n === null ? 'Unavailable' : n > 0 && n < 0.001 ? '<0.001%' : n.toFixed(3) + '%'
const colors = ['#65ebda', '#ffc17c']

function Members({ p, slot, coverage }: { p: Props; slot: 'a' | 'b'; coverage: Set<string> }) {
  const { c, update, entries, entry, names } = p
  const key = c[slot],
    letter = slot.toUpperCase()
  const { codes, url } = roster(key)
  const set = (value: string) => update({ ...c, [slot]: value, focusB: slot === 'b' && !!value })
  const edit = (keys: string[]) => set(custom(keys))
  const absent = codes.filter((k) => !coverage.has(k))
  return (
    <section className="card roster" aria-label={'Group ' + letter}>
      <div className="rosterTop">
        <label>
          {slot === 'a' ? 'Group A' : 'Compare with · Group B'}
          <select value={url ? key : key ? 'custom:' : ''} onChange={(e) => set(e.target.value)}>
            {slot === 'b' && <option value="">No comparison</option>}
            {options}
            <option value="custom:">Custom group</option>
          </select>
        </label>
        {key && (
          <label>
            Add an economy to {letter}
            <select value="" onChange={(e) => edit([...codes, e.target.value])}>
              <option value="" disabled>
                Choose economy…
              </option>
              {entries
                .filter((e) => e.code && !codes.includes(e.code))
                .map((e) => (
                  <option key={e.code} value={e.code} disabled={!coverage.has(e.code!)}>
                    {e.name} · {e.code}
                    {coverage.has(e.code!) ? '' : ' · unavailable'}
                  </option>
                ))}
            </select>
          </label>
        )}
      </div>
      {!key ? (
        <p>Choose a second group to compare both using the same year, goods and direction.</p>
      ) : (
        <>
          <p>
            {url ? <a href={url}>Fixed membership</a> : 'Custom membership'} · {codes.length}{' '}
            economies
            {url && ' · Edit to make a custom group'}
          </p>
          {url ? (
            <details>
              <summary>View or edit members</summary>
              <div className="chips">{chips()}</div>
            </details>
          ) : (
            <div className="chips">{chips()}</div>
          )}
          {entry &&
            (entry.code && coverage.has(entry.code) ? (
              !codes.includes(entry.code) && (
                <button className="action" onClick={() => edit([...codes, entry.code!])}>
                  + Add {entry.name} to {letter}
                </button>
              )
            ) : (
              <p>{entry.name} is unavailable in this BACI year.</p>
            ))}
          {!!absent.length && (
            <p role="alert">
              Unavailable in this year · {absent.map((k) => names[k] ?? k).join(', ')}. Remove to
              calculate.
            </p>
          )}
          {!codes.length && <p role="status">Add at least one economy to group {letter}.</p>}
        </>
      )}
    </section>
  )
  function chips() {
    return codes.map((k) => (
      <button
        key={k}
        aria-label={'Remove ' + (names[k] ?? k) + ' from ' + letter}
        onClick={() => edit(codes.filter((x) => x !== k))}
      >
        {names[k] ?? k} ×
      </button>
    ))
  }
}

function Overview({
  g,
  i,
  side,
  names,
}: {
  g: Group
  i: number
  side: Choice['side']
  names: Props['names']
}) {
  const r = g.result[side]
  const metrics = [
    ['Among members', g.result.internal],
    ['External imports', g.result.imports.book.total || null],
    ['External exports', g.result.exports.book.total || null],
  ] as const
  return (
    <section className="card blocStats">
      <h2 style={{ color: colors[i] }}>
        {i ? 'B' : 'A'} · {g.title} · {g.codes.length}{' '}
        {g.codes.length === 1 ? 'economy' : 'economies'}
      </h2>
      <dl>
        {metrics.map(([label, n]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {n === null
                ? label === 'Among members' && g.codes.length === 1
                  ? 'Not applicable'
                  : 'Unavailable'
                : '$' + exact(n)}
            </dd>
          </div>
        ))}
      </dl>
      <p>
        External {side} · {r.rows.length} recorded {side === 'imports' ? 'suppliers' : 'markets'}
      </p>
      <div className="blocRatios">
        <span>
          HHI<strong>{r.hhi?.toFixed(4) ?? 'Unavailable'}</strong>
        </span>
        <span>
          Top partner<strong>{percent(r.first)}</strong>
        </span>
        <span>
          Top three<strong>{percent(r.top3)}</strong>
        </span>
      </div>
      {!!g.result.links.length && (
        <details className="insideBloc">
          <summary>Internal sales · {g.result.links.length} relationships</summary>
          <p>Seller → buyer · Current USD · Included in the internal total</p>
          <ol tabIndex={0} aria-label={'Internal sales for group ' + (i ? 'B' : 'A')}>
            {g.result.links.map(({ seller, buyer, usd }) => (
              <li key={seller + buyer}>
                <span>
                  {names[seller]} → {names[buyer]}
                </span>{' '}
                <strong>${exact(usd)}</strong>
              </li>
            ))}
          </ol>
        </details>
      )}
      {directions.map(
        (d) =>
          g.result[d].gaps.length > 0 && (
            <p key={d}>
              No recorded {d} for {g.result[d].gaps.map((k) => names[k]).join(', ')}. Totals cover
              recorded flows only.
            </p>
          ),
      )}
    </section>
  )
}

function Partners({ p, groups, label }: { p: Props; groups: Group[]; label: string }) {
  const [reset, refresh] = useState(0)
  const [limit, show] = useState(5)
  const {
    names,
    entries,
    c: { side, year },
    entry,
    choose,
    profile,
  } = p
  const i = p.c.focusB && groups.length > 1 ? 1 : 0
  const g = groups[i],
    { book, rows } = g.result[side]
  const member = new Set(g.codes)
  const legend = scale('from', false)
  const fills: Record<string, string> = {},
    hints: Record<string, string> = {}
  for (const e of entries) {
    const k = e.code ?? ''
    const v = share(book, k)
    fills[e.name] = member.has(k) ? '#f1b568' : legend.fill(v)
    hints[e.name] = member.has(k) ? 'Group member' : percent(v)
  }
  const direction = side === 'imports' ? 'External suppliers' : 'External export markets'
  const title = (i ? 'B' : 'A') + ' · ' + g.title
  return (
    <>
      <div className="controlRow blocBar">
        <h2>{direction}</h2>
        {groups.length > 1 && (
          <div className="switch">
            {groups.map((item, j) => (
              <button
                key={j}
                onClick={() => p.update({ ...p.c, focusB: j === 1 })}
                aria-pressed={i === j}
              >
                Group {j ? 'B' : 'A'}
              </button>
            ))}
          </div>
        )}
        <label>
          Show partners
          <select value={limit} onChange={(e) => show(+e.target.value)}>
            {[5, 10, 20, 250].map((n) => (
              <option key={n} value={n}>
                {n === 250 ? 'All' : n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {title} · Each partner’s share is its {side === 'imports' ? 'sales to' : 'purchases from'}{' '}
        the group divided by the group’s external {side} ({compact(book.total || null)}). Members
        are excluded.
      </p>
      <div className="columns marketSplit">
        <section className="mapArea productMap" aria-label="External partner shares">
          <div className="controlRow">
            <b>{title}</b>
          </div>
          <World
            colors={fills}
            hints={hints}
            arcs={[]}
            selected={entry}
            choose={choose}
            caption={direction + ' · ' + title + ' · ' + year + ' · ' + label}
            reset={() => refresh(reset + 1)}
            resetId={reset}
          />
          <div className="legend">
            <div className="between">
              <b>% of external {side}</b>
              <span>
                <i style={{ background: '#f1b568' }} />
                Member
              </span>
              <span>
                <i style={{ background: missing }} />
                Unavailable
              </span>
            </div>
            <div className="scale">
              {legend.colors.map((color, j) => (
                <div key={color} style={{ background: color }}>
                  {j > 0 && <span>{legend.ticks[j - 1]}</span>}
                </div>
              ))}
            </div>
          </div>
          <p>
            Natural Earth · Select a map area or search above to inspect it. Some areas have no
            shape.
          </p>
          {entry && (
            <div className="blocInspect" role="status">
              <b>{entry.name}</b> ·{' '}
              {member.has(entry.code ?? '') ? 'Member' : percent(share(book, entry.code ?? ''))}{' '}
              <button className="action" onClick={() => profile(entry.name)}>
                Country profile ↗
              </button>
            </div>
          )}
        </section>
        <section className="card" aria-label={direction + ' ranking'}>
          <h3>{side === 'imports' ? 'Supplier → group' : 'Group → market'}</h3>
          <p>Current USD · Bars show shares on a 0–100% scale.</p>
          {!rows.length && (
            <p role="status">No external {side} recorded. Shares and concentration unavailable.</p>
          )}
          <ol className="blocList">
            {rows.slice(0, limit).map(([k, value]) => {
              const fraction = share(book, k)!
              return (
                <li key={k}>
                  <div>
                    {k === 'S19' ? (
                      <span>Other Asia, nes · residual</span>
                    ) : (
                      <button onClick={() => choose(names[k])}>{names[k]}</button>
                    )}
                    <strong>{percent(fraction)}</strong>
                  </div>
                  <span>${exact(value)}</span>
                  <div className="blocTrack" aria-hidden="true">
                    <div style={{ width: fraction + '%', background: colors[i] }} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </>
  )
}

export default function BlocView(p: Props) {
  const { c, update, meta, names } = p
  const { year, product, extra, side } = c
  const [attempt, retry] = useState(0)
  const annual = usePeriod(meta, year, attempt, false, false, true)
  const dict = useFile(product ? 'hs22.json' : '', catalog, attempt, meta)
  const index = useFile(product ? 'products/index.json' : '', readIndex, attempt, release)
  const [loaded, store] = useState<{ key: string; graphs?: Graph[] }>()
  const key = JSON.stringify([product, extra, attempt])
  const valid =
    index.data && index.data.dictionary === meta.files['hs22.json'] ? index.data : undefined
  useEffect(() => {
    if (!product || !valid) return
    let active = true
    loadProducts(valid, members(product, extra), checkedBytes)
      .then((ms) => {
        if (active) store({ key, graphs: ms.map((m) => m.flows) })
      })
      .catch(() => {
        if (active) store({ key })
      })
    return () => {
      active = false
    }
  }, [key, valid, product, extra])
  const failed =
    annual.errors.length ||
    !meta.baci.years[year] ||
    (product &&
      (index.error ||
        dict.error ||
        (index.data && !valid) ||
        (loaded?.key === key && !loaded.graphs)))
  const base = annual.data.graph
  const graph = product
    ? loaded?.key === key
      ? loaded.graphs?.[bacYears.indexOf(year)]
      : undefined
    : base
  const coverage = new Set(
    Object.keys(base?.exports ?? {}).filter((k) => k !== 'S19' && base?.imports[k]),
  )
  const groups: Group[] = []
  const selected = [c.a, c.b].filter(Boolean).map(roster)
  if (graph && base) {
    for (const item of selected) {
      const result = analyse(graph, item.codes, coverage)
      if (result) groups.push({ ...item, result })
    }
  }
  const shared = common(selected[0].codes, selected[1]?.codes ?? [])
  const label = scope(c, dict.data ?? {})
  const ready =
    !failed && base && graph && groups.length === selected.length && (!product || !!dict.data)
  const patch = (change: Partial<Choice>) => update({ ...c, ...change })
  return (
    <main className="profile strategy blocs">
      <div className="between">
        <div>
          <div className="kicker">CEPII BACI / Merchandise</div>
          <h1>Economic blocs</h1>
        </div>
        <button
          className="action"
          disabled={!ready}
          onClick={() => download('blocs-' + year, blocRows(c, groups, names, label))}
        >
          Download bloc CSV ↓
        </button>
      </div>
      <p>
        See how much members trade with each other and who supplies or buys their goods outside the
        group. Presets use fixed membership across all years. Search above to add an economy or
        choose one below.
      </p>
      <div className="controlRow blocBar">
        <label>
          Trade year
          <select value={year} onChange={(e) => patch({ year: +e.target.value })}>
            {bacYears.map((y) => (
              <option key={y} value={y}>
                {y}
                {y === 2024 ? ' · provisional' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Goods covered
          <select
            value={product ? 'product' : 'all'}
            onChange={(e) =>
              patch({ product: e.target.value === 'all' ? '' : '850760', extra: '' })
            }
          >
            <option value="all">All merchandise</option>
            <option value="product">Product or strategic group</option>
          </select>
        </label>
        <div className="switch">
          {directions.map((d) => (
            <button key={d} aria-pressed={side === d} onClick={() => patch({ side: d })}>
              {d === 'imports' ? 'Imports' : 'Exports'}
            </button>
          ))}
        </div>
      </div>
      {product && valid && dict.data && (
        <>
          <ProductPicker
            index={valid}
            dict={dict.data}
            product={product}
            extra={extra}
            set={patch}
          />
          <details>
            <summary>
              Product definition · {members(product, extra).length} unique HS22 codes
            </summary>
            <p>
              Nexus v{classification} · Overlapping codes count once. Groups cover selected goods
              only.
            </p>
            {[product, extra].map(
              (k) =>
                baskets[k] && (
                  <p key={k}>
                    {baskets[k].title} · {baskets[k].scope}
                  </p>
                ),
            )}
            {members(product, extra).map((k) => (
              <p key={k}>
                {k} · {dict.data?.[k]}
              </p>
            ))}
          </details>
        </>
      )}
      {base && (
        <div className="columns">
          <Members p={p} slot="a" coverage={coverage} />
          <Members p={p} slot="b" coverage={coverage} />
        </div>
      )}
      {!!shared.length && (
        <p className="blocWarning" role="status">
          Shared members · {shared.map((k) => names[k] ?? k).join(', ')}. Compare separately. Adding
          the two groups could double-count trade.
        </p>
      )}
      {failed ? (
        <div role="alert">
          Trade data unavailable. Check the product or switch to all merchandise.{' '}
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      ) : !graph || !base || (product && !dict.data) ? (
        <p role="status">Loading verified BACI flows…</p>
      ) : (
        ready && (
          <>
            <div className="kicker">
              {year}
              {year === 2024 ? ' provisional' : ''} · Current USD · CEPII BACI HS22 V202601
            </div>
            <h2 aria-live="polite">{label}</h2>
            <div className={groups.length > 1 ? 'columns' : 'solo'}>
              {groups.map((g, i) => (
                <Overview key={i} g={g} i={i} side={side} names={names} />
              ))}
            </div>
            <p>
              Internal trade counts each sale between members once. Imports come from outsiders.
              Exports go to outsiders. HHI measures concentration from 0 to 1. A higher value means
              greater reliance on fewer external partners.
            </p>
            <Partners p={p} groups={groups} label={label} />
          </>
        )
      )}
      <details className="definition">
        <summary>Membership, calculations and CSV</summary>
        <p>
          {version} · EU 27, seven G7 countries (EU institutions excluded), original BRICS five,
          ASEAN 2023 ten and Mercosur founders. These are fixed economic comparisons. BACI customs
          areas can differ from political boundaries. Each preset links to its membership source.
          Editing it creates a custom group.
        </p>
        <p>
          Pool trade with each outsider first. HHI adds squared fractional shares. Top three
          combines the largest shares, up to three partners. No recorded positive flow leaves an
          amount unavailable. A single member has no internal cross-border trade. The CSV includes
          both directions and all partners, even those outside the displayed ranking. Blank amounts
          are unavailable. Copy the address bar to share your selections.
        </p>
      </details>
      <p className="profileFoot">
        {baciCredit(year)} · 2022–2024 only · Final year provisional. Positive gross merchandise
        flows. Gaps do not prove zero trade. Other Asia, nes (S19) counts as one external residual
        area and cannot be a member.{' '}
        <a href="https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37">CEPII</a> ·{' '}
        <a href="https://www.data.gouv.fr/pages/legal/licences/etalab-2-0">Etalab 2.0</a>
      </p>
    </main>
  )
}
