import { useEffect, useMemo, useState } from 'react'
import Guide from './Guide'
import { checkedBytes, release, useFile, usePeriod } from './data'
import { type Direction, type Manifest } from './economics'
import type { Entry } from './geography'
import { baciLabel } from './Panel'
import { bacYears } from './profile'
import { chapters } from './chapters'
import { baskets, classification, members, scopeLabel, overlap } from './commodities'
import { loadProducts, type Index, type Market } from './products'
import { ProductMap } from './ProductMap'
import { Summary, Timeline, Pair, Alternatives, Rankings, exportMarket } from './MarketViews'

export const catalog = (x: unknown) => x as Record<string, string>
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, ' ')
export const readIndex = (x: unknown) => {
  const data = x as Index
  if (data.schema !== 1 || data.years.join() !== bacYears.join() || !data.files || !data.counts)
    throw Error('Index')
  return data
}
const tabs = ['Dependencies', 'Bilateral', 'Suppliers', 'World rankings']
export type Filters = {
  product: string
  extra: string
  partner: string
  side: Direction
  year: number
  tab: number
}
type Props = {
  simulate: (partner: string) => void
  meta: Manifest
  entry?: Entry
  entries: Entry[]
  names: Record<string, string>
  choose: (name: string) => void
  profile: (name: string) => void
  filter: Filters
  update: (f: Filters) => void
}
export default function Strategy(p: Props) {
  const [attempt, retry] = useState(0)
  const dict = useFile('hs22.json', catalog, attempt, p.meta)
  const data = useFile('products/index.json', readIndex, attempt, release)
  if (dict.loading || data.loading) return <main role="status">Loading product directory…</main>
  if (!data.data || !dict.data || data.data.dictionary !== p.meta.files['hs22.json'])
    return (
      <main>
        <div role="alert">
          Product directory unavailable or mismatched.{' '}
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      </main>
    )
  return <Explorer {...p} dict={dict.data} index={data.data} />
}
function Explorer({
  simulate,
  index,
  dict,
  meta,
  entry,
  entries,
  names,
  choose,
  profile,
  filter,
  update,
}: Props & { index: Index; dict: Record<string, string> }) {
  const [limit, setLimit] = useState(5)
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState<{ key: string; markets?: Market[] }>()
  const { product, extra, side, year, tab } = filter
  function set(next: Partial<Filters>) {
    update({ ...filter, ...next })
  }
  const code = entry?.code ?? ''
  const people = entries.filter((e) => e.ref?.baci && e.code !== 'MYT')
  const partner =
    filter.partner === code ||
    !(filter.partner === 'S19' || people.some((e) => e.code === filter.partner))
      ? code === 'CHN'
        ? 'DEU'
        : 'CHN'
      : filter.partner
  const codes = members(product, extra)
  const key = codes.join(',') + '/' + attempt
  const scope = [product, extra]
    .filter(Boolean)
    .map((k) => scopeLabel(k, dict))
    .join(' + ')
  const markets = result?.key === key ? result.markets : undefined
  const current = usePeriod(meta, year, attempt, false, false, tab === 3)
  useEffect(() => {
    let live = true
    loadProducts(index, members(product, extra), checkedBytes)
      .then((markets) => {
        if (live) setResult({ key, markets })
      })
      .catch(() => {
        if (live) setResult({ key })
      })
    return () => {
      live = false
    }
  }, [key, index, product, extra])
  function inspect(k: string) {
    set({ partner: k, tab: 1 })
    window.scrollTo(0, 0)
  }
  const fail = (result?.key === key && !markets) || current.errors.length > 0
  const s = markets
    ? { markets, year, side, code, partner, names, codes, scope, all: current.data.graph }
    : undefined
  const title = entry?.name ?? 'Choose an economy'
  return (
    <main className="profile strategy">
      <div className="between">
        <div>
          <div className="kicker">Strategic supply chains / HS22</div>
          <h1>{title}</h1>
        </div>
        {people.some((e) => e.code === code) && (
          <button className="action" onClick={() => simulate(partner)}>
            Simulate this trade ↗
          </button>
        )}
        {entry?.code && (
          <button className="action" onClick={() => profile(title)}>
            Country profile ↗
          </button>
        )}
      </div>
      <Guide topic="products" />
      <ProductPicker {...{ index, dict, product, extra, set }} />
      <h2>{scope}</h2>
      <p>
        {baciLabel(year)} · Merchandise · {codes.length} unique HS22{' '}
        {codes.length === 1 ? 'code' : 'codes'}
        {extra
          ? ' · Overlapping codes counted once · ' +
            (members(product).length + members(extra).length - codes.length)
          : ''}{' '}
        · History 2022–2024 {year !== 2024 && '(2024 provisional)'}
      </p>
      <details className="definition">
        <summary>Definitions, codes & limits</summary>
        <p>
          Nexus classification v{classification}. Research selections based on the{' '}
          <a href="data/hs22.json">CEPII product dictionary</a>. Group shares combine current USD
          across different goods and may hide differences within a group. No group is exhaustive.
        </p>
        {[product, extra]
          .filter((k) => baskets[k])
          .map((k) => (
            <p key={k}>
              <b>{baskets[k].title}</b> · {baskets[k].scope}
            </p>
          ))}
        {codes.map((k) => (
          <p key={k}>
            <button className="action" onClick={() => set({ product: k, extra: '' })}>
              {k}
            </button>{' '}
            {dict[k]} {overlap(k).length > 1 && ' · Shared by ' + overlap(k).join(' and ')}
          </p>
        ))}
      </details>
      <div className="tradeTitle">
        <label>
          Economy
          <select
            aria-label="Reporting economy"
            value={people.some((e) => e.code === code) ? title : ''}
            onChange={(e) => choose(e.target.value)}
          >
            <option disabled value="">
              Choose economy
            </option>
            {people.map((e) => (
              <option key={e.code}>{e.name}</option>
            ))}
          </select>
        </label>
        {tab < 2 && (
          <label>
            Partner
            <select
              aria-label="Trading partner"
              value={partner}
              onChange={(e) => set({ partner: e.target.value })}
            >
              {people
                .filter((e) => e.code !== code)
                .map((e) => (
                  <option key={e.code} value={e.code}>
                    {e.name}
                  </option>
                ))}
              <option value="S19">Other Asia, nes (residual)</option>
            </select>
          </label>
        )}
        <label>
          Year
          <select
            aria-label="Product year"
            value={year}
            onChange={(e) => set({ year: +e.target.value })}
          >
            {bacYears.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        {tab === 0 && (
          <label>
            Partners
            <select
              value={limit}
              aria-label="Number of product partners"
              onChange={(e) => setLimit(+e.target.value)}
            >
              {[5, 10, 20, 250].map((n) => (
                <option key={n} value={n}>
                  {n === 250 ? 'All' : n}
                </option>
              ))}
            </select>
          </label>
        )}
        {tab !== 1 && tab !== 2 && (
          <div className="switch">
            {(['imports', 'exports'] as const).map((d) => (
              <button key={d} aria-pressed={side === d} onClick={() => set({ side: d })}>
                {d === 'imports' ? 'Imports' : 'Exports'}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="profileTabs">
        {tabs.map((label, i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            onClick={() => set({ tab: i, ...(i === 2 ? { side: 'imports' as const } : {}) })}
          >
            {label}
          </button>
        ))}
        {s && !fail && !current.loading && entry?.ref?.baci && code !== 'MYT' && (
          <button className="action" onClick={() => exportMarket(s, tab)}>
            CSV · {tab === 3 ? year : 'all rows 2022–24'} ↓
          </button>
        )}
      </div>
      {!entry?.ref?.baci || code === 'MYT' ? (
        <p>{entry && title + ' has no separate BACI records. '}Choose a reporting economy.</p>
      ) : !codes.every((k) => index.counts[k]?.some(Boolean)) ? (
        <p>No recorded trade for this product. Select a product from the directory.</p>
      ) : fail ? (
        <div role="alert">
          Could not verify product data. <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      ) : !s || current.loading ? (
        <p role="status">Loading product observations…</p>
      ) : (
        <>
          {!entry.region && (
            <p>No separate polygon at this scale. All calculations include the selected economy.</p>
          )}
          {tab === 0 ? (
            <>
              <div className="columns marketSplit">
                <ProductMap
                  entries={entries}
                  entry={entry}
                  m={s.markets[year - 2022]}
                  side={side}
                  names={names}
                  partner={partner}
                  limit={limit}
                  choose={choose}
                  caption={scope.slice(0, 80) + ' · ' + baciLabel(year)}
                />
                <Summary s={s} limit={limit} inspect={inspect} />
              </div>
              <Timeline key={key + code + side + year} s={s} />
            </>
          ) : tab === 1 ? (
            <>
              {partner !== 'S19' && (
                <button
                  className="action"
                  onClick={() => {
                    choose(names[partner])
                    set({ partner: code })
                  }}
                >
                  Swap economies
                </button>
              )}
              {partner !== 'S19' && (
                <button className="action" onClick={() => profile(names[partner])}>
                  {names[partner]} country profile ↗
                </button>
              )}
              <Pair key={code + partner + key + year} s={s} />
            </>
          ) : tab === 2 ? (
            <Alternatives s={s} inspect={inspect} />
          ) : (
            <Rankings
              s={s}
              select={(name) => {
                choose(name)
                set({ tab: 0 })
              }}
            />
          )}
        </>
      )}
      <p className="profileFoot">
        CEPII BACI HS22 V202601 · updated 30 January 2026 · 2022–2024 only · 2024 provisional.
        Positive flows in current USD. Missing records are unavailable, including blank CSV values.
        Other Asia, nes (S19) is a residual area included in totals and rankings without a polygon.{' '}
        <a href="https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37">
          CEPII source
        </a>
      </p>
    </main>
  )
}

export function ProductPicker({
  index,
  dict,
  product,
  extra,
  set,
}: {
  index: Index
  dict: Record<string, string>
  product: string
  extra: string
  set: (patch: Partial<Pick<Filters, 'product' | 'extra'>>) => void
}) {
  const [query, search] = useState('')
  const [chapter, selectChapter] = useState('')
  const products = useMemo(
    () =>
      Object.keys(dict)
        .filter((k) => index.counts[k]?.some(Boolean))
        .sort(),
    [dict, index],
  )
  const searchText = useMemo(
    () => products.map((k) => normalize(k + ' ' + dict[k])),
    [products, dict],
  )
  const term = normalize(query).trim()
  const matches = useMemo(() => {
    if (!term && !chapter) return products
    const words = term.split(/ +/)
    return products.filter(
      (k, i) => k.startsWith(chapter) && words.every((w) => searchText[i].includes(w)),
    )
  }, [term, chapter, products, searchText])
  const groups = Object.keys(baskets).filter(
    (k) => !chapter && (!term || baskets[k].title.toLowerCase().includes(term)),
  )
  function pick(product: string) {
    set({ product, extra: '' })
    search('')
    selectChapter('')
  }
  const show = chapter ? matches : matches.slice(0, 150)
  const shown = [...groups, ...show]
  return (
    <div className="picker card">
      <label>
        Find a product
        <input
          type="search"
          aria-label="Find HS product"
          placeholder="Name or six digits…"
          name="product"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && shown.length) pick(shown[0])
          }}
        />
      </label>
      <label>
        Browse chapters
        <select value={chapter} onChange={(e) => selectChapter(e.target.value)}>
          <option value="">All chapters</option>
          {Object.keys(chapters)
            .sort()
            .filter((c) => c !== '99')
            .map((c) => (
              <option key={c} value={c}>
                {c} · {chapters[c]}
              </option>
            ))}
        </select>
      </label>
      <label>
        Product or group
        <select
          aria-label="Product or group"
          value={term || chapter ? '' : product}
          onChange={(e) => {
            if (e.target.value) pick(e.target.value)
          }}
        >
          {(term || chapter) && (
            <option value="">{shown.length ? 'Choose a match' : 'No matches'}</option>
          )}
          {!shown.includes(product) && !term && !chapter && (
            <option value={product}>{scopeLabel(product, dict)}</option>
          )}
          <optgroup label="Strategic groups">
            {groups.map((k) => (
              <option key={k} value={k}>
                {baskets[k].title}
              </option>
            ))}
          </optgroup>
          <optgroup label="HS22 products">
            {show.map((k) => (
              <option key={k} value={k}>
                {scopeLabel(k, dict)}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label>
        Combine with
        <select
          aria-label="Combine with group"
          value={extra}
          onChange={(e) => set({ extra: e.target.value })}
        >
          <option value="">None</option>
          {Object.keys(baskets)
            .filter((k) => k !== product)
            .map((k) => (
              <option key={k} value={k}>
                {baskets[k].title}
              </option>
            ))}
        </select>
      </label>
      <p aria-live="polite">
        {matches.length.toLocaleString('en-US')} products ·{' '}
        {matches.length > show.length
          ? 'First 150 shown. Select a chapter to browse all its products. '
          : ''}
        Press Enter to apply the first match. Each code counts once.
      </p>
    </div>
  )
}
