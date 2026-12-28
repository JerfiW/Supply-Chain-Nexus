import { lazy, Suspense, useMemo, useCallback, useLayoutEffect, useRef, useEffect, useState } from 'react'
import { Privacy } from './usage'
import { createRoot } from 'react-dom/client'
import snapshot from './snapshot.json'
import { usePeriod, useSnapshot } from './data'
import { connection, directory, type Arc } from './geography'
import {
  baci,
  bilateral,
  change,
  concentration,
  format,
  metrics,
  missing,
  scale,
  scope,
  value,
  type Direction,
  type Metric,
} from './economics'
import Guide from './Guide'
import Panel from './Panel'
import { rank } from './profile'
import { World } from './World'
import { Search } from './Search'
import './style.css'
import './profile.css'
import './strategy.css'
import type { Filters } from './Strategy'
import { readLens } from './exposure'
import { baskets } from './commodities'
import { decode, encode, example, type Scenario } from './scenarios'
import './laboratory.css'

import { defaults, readChoice, writeChoice } from './blocs'
function toolUnavailable() {
  return {
    default: () => <main><div role="alert">
      Could not load this tool. Check your connection and{' '}
      <button onClick={() => location.reload()}>reload this view</button>.
    </div></main>,
  }
}
const Profile = lazy(() => import('./Country').catch(toolUnavailable))
const Strategy = lazy(() => import('./Strategy').catch(toolUnavailable))
const ValueAdded = lazy(() => import('./ValueAdded').catch(toolUnavailable))
const Laboratory = lazy(() => import('./Laboratory').catch(toolUnavailable))
const Blocs = lazy(() => import('./BlocView').catch(() => ({
  default: () => <main><div role="alert">Could not load economic blocs.{' '}
    <button onClick={() => location.reload()}>Reload</button></div></main>,
})))
const Briefing = lazy(() => import('./Briefing').catch(() => ({
  default: () => <main><div role="alert">Briefing unavailable.{' '}
    <button onClick={() => location.reload()}>Reload</button></div></main>,
})))
const initial = new URLSearchParams(location.search)
const get = (name: string) => initial.get(name) ?? ''
const start: Metric = Object.hasOwn(metrics, get('metric')) ? (get('metric') as Metric) : 'tradePct'
const initialYear = (year: number) =>
  year >= (baci(start) ? 2022 : 1960) &&
  year <= (baci(start) ? 2024 : 2025) &&
  Number.isInteger(year)
const fallback = directory({})
const groups = [
  ['Goods & services', ['tradePct', 'exportsPct', 'importsPct']],
  ['Merchandise only', ['goodsTradePct', 'goodsExportsPct', 'goodsImportsPct']],
  ['Concentration · BACI', ['supplierHhi', 'marketHhi']],
  ['Bilateral dependency · BACI', ['from', 'to']],
  ['Preview', ['geography']],
] as const

function Methods({ back }: { back: () => void }) {
  return (
    <article>
      <button onClick={back}>← Back to explorer</button>
      <p className="kicker">Supply Chain Nexus / Research notes</p>
      <h1>Reading the map</h1>
      <p>
        Search by name or three-letter code. On the flat map, zoom in and drag to pan, or focus the
        zoomed map and use arrow keys. Select an area for its figures. The address bar keeps the
        indicator, years, selection and partner settings.
      </p>
      <p>
        Colour shows the selected indicator for the observation year. In comparison mode, subtract
        the comparison year from the displayed year. The change is in percentage points or HHI
        units. Thresholds include their lower bound. A missing year leaves the change unavailable.
        The circle and white outline identify the selected area.
      </p>
      <section aria-label="Data freshness">
        <h2>Data freshness</h2>
        <p>
          Chart years refer to economic activity. Retrieval dates show when Nexus collected
          the files in this reviewed snapshot.
        </p>
        <ul>
          <li>
            <strong>World Bank WDI</strong> · 1960–2025 · updated {snapshot.wdi.updated} ·
            retrieved {snapshot.wdi.retrieved}. Some indicators have gaps or shorter histories.
          </li>
          <li>
            <strong>CEPII BACI HS22 V202601</strong> · 2022–2024 · released 2026-01-22 ·
            updated {snapshot.baci.updated} · retrieved {snapshot.baci.retrieved}.
            The 2024 merchandise figures are provisional.
          </li>
          <li>
            <strong>OECD TiVA 2026</strong> · 1995–2024 · retrieved {snapshot.tiva.retrieved}.
            Modelled industry estimates. Named origins cover 2024 only. The industry links view uses a separate 2024 extract retrieved 2026-12-21.
          </li>
        </ul>
        <p>
          New releases can be under review. This snapshot cannot tell whether a later check
          failed. See the{' '}
          <a href="https://github.com/JerfiW/Supply-Chain-Nexus/actions">
            source check history
          </a>{' '}
          for results. A successful check alone does not update the charts.
        </p>
      </section>
      <h2>Trade relative to GDP</h2>
      <p>
        World Bank World Development Indicators (WDI), 1960–2025, updated {snapshot.wdi.updated}. Goods
        and services ratios use national accounts. Merchandise ratios divide WTO merchandise
        exports, imports or their sum by current GDP and multiply by 100. Balance is exports minus
        imports. Gross flows can exceed domestic value added because of re-exports and imported
        inputs. These ratios do not predict GDP losses.
      </p>
      <h2>Suppliers and markets</h2>
      <p>
        CEPII BACI HS22 V202601 covers 2022–2024. Released 22 January 2026, catalogue updated 30
        January 2026. Treat 2024 as provisional. Gaulier and Zignago (2010), CEPII Working Paper
        2010-23. BACI reconciles mirror reports on a free-on-board basis. Its totals may differ from
        WDI.
      </p>
      <p>
        For each economy, divide the value imported from a supplier by all its recorded imports. For
        exports, divide sales to a market by all its recorded exports. Use the same year and
        direction, including unspecified products and residual areas. Select a partner to keep it
        fixed while exploring other economies. The reference economy’s self-share is undefined.
      </p>
      <p>
        The Herfindahl–Hirschman index (HHI) adds squared fractional partner shares. Higher values
        mean greater concentration. One partner gives 1, four equal partners give 0.25. It cannot
        establish political leverage. Partner lines connect approximate geographic centres. They
        represent trade relationships, not shipping routes.
      </p>
      <h2>Country profiles</h2>
      <p>
        Open a full profile from the sidebar. Comparisons use the same calendar year and source for
        both economies. Each top group adds the largest recorded partner shares. The effective count
        is one divided by HHI. Product shares group six-digit HS22 codes by their first two digits
        and include unspecified goods. Chapter names are shortened. A gap means no observation.
        Downloads keep missing numbers blank.
      </p>
      <h2>Economic blocs</h2>
      <p>Use a fixed roster or build a group. Trade between two members counts once as internal.
        Each external supplier’s share divides its sales to the group by all purchases from outside.
        Export market shares use sales to outsiders instead. Concentration uses these pooled shares.
        Compare overlapping groups separately. See the{' '}
        <a href="https://github.com/JerfiW/Supply-Chain-Nexus/blob/main/docs/METHODOLOGY.md#economic-blocs">bloc methods</a>.
      </p>
      <h2>Scenario Laboratory</h2>
      <p>
        Hypothetical scenarios apply severity to recorded BACI product flows, then recover the
        user-selected percentage of the disruption. Divide the remaining shortfall by the same
        period’s relevant imports or exports. Short periods assume uniform monthly trade. See
        Scenario Laboratory for assumptions, denominators and comparisons. No GDP or welfare forecast.
      </p>
      <h2>Strategic supply chains and value added</h2>
      <p>
        Supply chains uses recorded HS22 trade in 2022–2024. Search by code or product name, or
        choose a research group. Combined groups count each code once. The dependency map shows
        concentration or a partner’s share. The bilateral view compares the same flow with the
        buyer’s imports and seller’s exports. Supplier lists describe recorded trade without
        estimating replacement capacity.
      </p>
      <p>
        Trade in Value Added uses{' '}
        <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">
          OECD TiVA 2026
        </a>{' '}
        input-output estimates for 1995–2024. Its industries cover goods and services. They do not
        identify HS products. The industry links view uses a separate 2024 selection of OECD’s EXGRVA estimates
        by origin and exporting industry. These measure value embodied in exports across production stages.
        Foreign exposure compares each origin with the exporting industry's gross exports to the world.
        These estimates include indirect contributions. They cannot tell you how much one factory buys directly from another. Neither view predicts GDP or welfare losses. Keep OECD credits with
        derivatives and require downstream acknowledgement. See the{' '}
        <a href="https://www.oecd.org/en/about/terms-conditions.html">OECD data terms</a>.
      </p>
      <h2>Coverage and attribution</h2>
      <p>
        Figures use current US dollars unless indicated. Reported zeros are retained. Missing
        inputs, a zero denominator or absent BACI records never imply zero dependence. Data are not
        interpolated. A region can be present in only one source. Other Asia, nes is a residual
        grouping and has no assigned polygon.
      </p>
      <p>
        Natural Earth 1:110m via <a href="atlas-license.txt">world-atlas</a>. The flat Equal Earth
        map preserves relative area. The optional <a href="maplibre-license.txt">MapLibre globe</a>{' '}
        uses the same simplified boundaries. Some economies are listed without shapes. Geographic
        matches may differ from historical or customs areas. Boundaries imply no position on
        disputed status.
      </p>
      <p>
        The World Bank: World Development Indicators: national statistical offices, central banks,
        OECD, World Bank staff, WTO, UN and Eurostat. Nexus filters and aligns the bulk data,
        derives merchandise ratios and calculates balances. Retain source acknowledgements and
        pass this requirement on to further recipients. See{' '}
        <a href="data/manifest.json">series credits, transformations and file provenance</a>,{' '}
        <a href="https://www.worldbank.org/ext/en/legal/terms-conditions/datasets">
          World Bank dataset terms
        </a>
        , <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>,{' '}
        <a href="https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37">CEPII BACI</a>{' '}
        and <a href="https://www.data.gouv.fr/pages/legal/licences/etalab-2-0">Etalab 2.0</a>. No
        affiliation or endorsement.
      </p>
    </article>
  )
}

function Agent() {
  return (
    <main className="agentPage">
      <article>
        <strong>Separate paid AI agent skill</strong>
        <h1>Nexus Trade Analyst</h1>
        <p>Compare suppliers across countries or economic blocs and explore how much trade
          would remain uncovered after a hypothetical disruption.</p>
        <h2>What you can ask</h2>
        <p>Which economies relied most on one supplier for battery imports?
          How would their shortfalls compare if half of those imports were disrupted?</p>
        <p>The skill runs Python scripts with historical CEPII BACI data for 2022–2024
          (2024 provisional). It covers all merchandise totals and 17 selected product codes
          across batteries, chips and minerals. Scenarios are hypothetical, not forecasts.</p>
        <a href="https://www.agensi.io/skills/nexus-global-trade-supply-chain-risk-analyst" rel="noreferrer">View the agent on Agensi ↗</a>
        <p>Supply Chain Nexus remains free. You can use every tool here without buying the skill.</p>
      </article>
    </main>
  )
}

function App() {
  const [section, setSection] = useState(
    ['supply', 'tiva', 'lab', 'blocs', 'agent'].includes(get('view')) ? get('view') : '',
  )
  const [bloc, setBloc] = useState(() => readChoice(initial))
  const [lens, setLens] = useState(() => readLens(initial))
  const [lab, setLab] = useState(initial.get('case') ?? (section === 'lab' ? encode(example) : ''))
  const [saved, setSaved] = useState(get('pin'))
  const [notice, setNotice] = useState('')
  function updateCase(s: Scenario) {
    setNotice('')
    setLab(encode(s))
  }
  const [filters, setFilters] = useState<Filters>({
    year: [2022, 2023, 2024].includes(+get('sy')) ? +get('sy') : 2024,
    product: /^\d{6}$/.test(get('hs')) || Object.hasOwn(baskets, get('hs')) ? get('hs') : '850760',
    extra: Object.hasOwn(baskets, get('union')) ? get('union') : '',
    partner: /^[A-Z0-9]{3}$/.test(get('peer')) ? get('peer') : 'CHN',
    tab: [1, 2, 3].includes(+get('tab')) ? +get('tab') : 0,
    side: get('side') === 'exports' && get('tab') !== '2' ? 'exports' : 'imports',
  })
  const [methods, showMethods] = useState(false)
  const tools = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const nav = tools.current!
    const active = nav.querySelector<HTMLElement>('button[aria-pressed="true"]')!
    const line = nav.querySelector<HTMLElement>('.toolLine')!
    const align = () => {
      line.style.transform = 'translate(' + active.offsetLeft + 'px,' +
        (active.offsetTop + active.offsetHeight - 2) + 'px) scaleX(' + active.offsetWidth + ')'
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(nav)
    nav.querySelectorAll('button').forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [methods, section])
  const [attempt, retry] = useState(0)
  const [metric, setMetric] = useState<Metric>(start)
  const [year, setYear] = useState(initialYear(+get('year')) ? +get('year') : 2024)
  const [profile, showProfile] = useState(get('profile') === '1')
  const py = +get('observation')
  const [observation, setObservation] = useState(
    Number.isInteger(py) && py >= 1960 && py <= 2025 ? py : year,
  )
  const [brief, setBrief] = useState(() => {
    if (!profile || section || !get('brief')) return ''
    return get('area') && py >= 1960 && py <= 2025 && Number.isInteger(py) ? get('brief') : 'invalid'
  })
  const [benchmark, setBenchmark] = useState(get('vs'))
  const [base, setBase] = useState(
    initialYear(+get('base')) && get('base') !== get('year') ? +get('base') : 0,
  )
  // Old profile and research links could omit the original example economy.
  const legacyExample = profile || section === 'supply' || section === 'tiva'
  const [name, select] = useState(initial.get('area') ?? (legacyExample ? 'Germany' : ''))
  const [target, setTarget] = useState(get('partner') || 'CHN')
  const [direction, setDirection] = useState<Direction>(
    start === 'to' || start === 'marketHhi'
      ? 'exports'
      : start === 'from' || start === 'supplierHhi'
        ? 'imports'
        : get('direction') === 'exports'
          ? 'exports'
          : 'imports',
  )
  const [lines, setLines] = useState(get('lines') === '1')
  const [count, setCount] = useState([5, 10, 20, 250].includes(+get('count')) ? +get('count') : 5)
  const [resetId, reset] = useState(0)
  const { manifest, refs } = useSnapshot(attempt)
  const meta = manifest.data
  const entries = refs.data ?? fallback
  const entry = entries.find((e) => e.name === name)
  const { byCode, names, partners } = useMemo(() => {
    const byCode = new Map(entries.filter((e) => e.code).map((e) => [e.code!, e]))
    const names: Record<string, string> = { S19: 'Other Asia, nes' }
    byCode.forEach((e, k) => {
      names[k] = e.name
    })
    const partners = entries.filter((e) => e.ref?.baci && e.code !== 'MYT')
    return { byCode, names, partners }
  }, [entries])
  const partner = partners.some((e) => e.code === target) ? target : 'CHN'
  const pair = bilateral(metric)
  const geo = metric === 'geography'
  const bac = baci(metric)
  const years = meta
    ? Object.keys(bac ? meta.baci.years : meta.wdi.coverage)
        .map(Number)
        .reverse()
    : [year]
  const compare = geo || base === year ? 0 : base
  const details = !!entry && !geo
  // A deep link into a research tool doesn't need the explorer's background layers.
  const mapMeta = profile || methods || section ? undefined : meta
  const now = usePeriod(
    mapMeta,
    year,
    attempt,
    details || (!geo && !bac),
    details || concentration(metric),
    details || pair,
  )
  const previous = usePeriod(mapMeta, compare, attempt, !bac, concentration(metric), pair)
  const loading = manifest.loading || refs.loading || now.loading || previous.loading
  const errors = [
    ...(manifest.error ? ['Snapshot manifest'] : []),
    ...(refs.error ? ['Directory unavailable'] : []),
    ...now.errors,
    ...previous.errors,
  ]
  const layer = pair ? 'graph' : bac ? 'hhi' : 'wdi'
  const mapFailed = manifest.error || refs.error || now.failed[layer] || previous.failed[layer]
  const availability = !!meta?.baci.years[year]
  const provisional = meta?.baci.provisionalYears.some((y) => y === year || y === compare)
  const source = geo ? 'Natural Earth' : bac ? 'CEPII BACI' : 'World Bank WDI'
  const period = geo ? '' : compare ? compare + ' → ' + year : String(year)
  const title = pair
    ? (metric === 'from' ? 'Imports from ' : 'Exports to ') + (names[partner] ?? partner)
    : metrics[metric]
  const caption = [
    title,
    scope(metric),
    period,
    source,
    bac && provisional ? '2024 provisional' : '',
  ]
    .filter(Boolean)
    .join(' · ')
  const { legend, colors, hints, covered, searchOnly, read } = useMemo(() => {
    const legend = scale(metric, !!compare)
    const colors: Record<string, string> = {},
      hints: Record<string, string> = {}
    function read(code?: string) {
      const current = value(now.data, code, metric, partner)
      const prior = value(previous.data, code, metric, partner)
      return { current, prior, result: compare ? change(current, prior) : current }
    }
    let covered = 0
    let searchOnly = 0
    for (const e of entries) {
      const { current, prior, result } = read(e.code)
      colors[e.name] = geo ? '#396179' : legend.fill(result)
      if (result !== null) {
        covered++
        if (!e.region) searchOnly++
      }
      hints[e.name] = geo
        ? (e.code ?? 'No matched economy')
        : format(result, metric, !!compare) +
          (compare ? ' (' + format(prior, metric) + ' → ' + format(current, metric) + ')' : '')
    }
    return { legend, colors, hints, covered, searchOnly, read }
  }, [metric, compare, now.data, previous.data, partner, entries, geo])
  const book = now.data.graph?.[direction][entry?.code ?? '']
  const { arcs, candidates } = useMemo(() => {
    const arcs: Arc[] = []
    const candidates = pair
      ? rank(book).filter(([code]) => code === partner)
      : rank(book).slice(0, Math.min(count, 20))
    if (lines && entry?.region && book) {
      for (const [code, amount] of candidates) {
        const other = byCode.get(code)?.region
        if (other)
          arcs.push(
            direction === 'imports'
              ? connection(other, entry.region, (100 * amount) / book.total)
              : connection(entry.region, other, (100 * amount) / book.total),
          )
      }
    }
    return { arcs, candidates }
  }, [book, pair, partner, count, lines, entry, byCode, direction])

  function switchMetric(m: Metric) {
    setMetric(m)
    if (m === 'from' || m === 'supplierHhi') setDirection('imports')
    if (m === 'to' || m === 'marketHhi') setDirection('exports')
    if (baci(m)) {
      const y = meta?.baci.years[year] ? year : 2024
      setYear(y)
      if (!meta?.baci.years[base] || y === base) setBase(0)
    }
    if (m === 'geography') {
      setBase(0)
      setLines(false)
    }
  }
  function changeDirection(d: Direction) {
    setDirection(d)
    if (pair) setMetric(d === 'imports' ? 'from' : 'to')
    if (concentration(metric)) setMetric(d === 'imports' ? 'supplierHhi' : 'marketHhi')
  }
  function pick(code: string) {
    setTarget(code)
    switchMetric(direction === 'imports' ? 'from' : 'to')
    setLines(true)
  }
  function openSection(view: string) {
    setBrief('')
    setSection(view)
    showMethods(false)
    showProfile(false)
    window.scrollTo(0, 0)
  }
  function startLab(fromSupply?: string) {
    if (fromSupply || !lab) {
      const id = partners.find((p) => p.name === name)?.code
      const peer = fromSupply ?? (id === 'CHN' ? 'DEU' : 'CHN')
      updateCase({
        ...example,
        targets: [id ?? 'DEU'],
        peers: [peer],
        ...(fromSupply
          ? {
              product: filters.product,
              extra: filters.extra,
              year: filters.year,
              mode: filters.side === 'imports' ? 'supply' : 'demand',
            }
          : {}),
      })
      if (!id) setNotice('No BACI reporter selected. Showing the Germany example.')
    }
    openSection('lab')
  }
  function openProfile(area: string) {
    if (section === 'supply') setObservation(filters.year)
    select(area)
    setSection('')
    showProfile(true)
    setBenchmark('')
  }
  function backToMap() {
    setBrief('')
    setSection('')
    showMethods(false)
    showProfile(false)
    window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('.openProfile')?.focus({ preventScroll: true }),
    )
  }
  function choose(area: string) {
    if (section === 'agent') backToMap()
    if (section === 'lab') {
      const selected = partners.find((p) => p.name === area)?.code
      const s = decode(lab)
      showMethods(false)
      if (!selected || !s || (s.peers.length === 1 && s.peers[0] === selected)) {
        setNotice('Selection unchanged. Choose a BACI reporter distinct from the partner.')
      } else updateCase({ ...s, targets: [selected], all: false })
      return
    }
    if (profile && name !== area) setBrief('')
    if (profile && entries.find((e) => e.name === area)?.code === benchmark) setBenchmark('')
    select(area)
    showMethods(false)
  }
  const resetView = useCallback(() => {
    select('')
    setLines(false)
    reset((n) => n + 1)
  }, [])
  useEffect(() => {
    const params = new URLSearchParams({ metric, area: name, year: String(year), direction })
    if (compare) params.set('base', String(compare))
    if (pair) params.set('partner', target)
    if (count !== 5) params.set('count', String(count))
    if (lines) params.set('lines', '1')
    if (profile) {
      params.set('profile', '1')
      params.set('observation', String(observation))
      if (benchmark) params.set('vs', benchmark)
      if (brief) {
        params.set('brief', brief)
        if (brief.endsWith('~1') && lab) params.set('case', lab)
      }
    }
    if (section) params.set('view', section)
    if (section === 'blocs') writeChoice(params, bloc)
    if (section === 'tiva' && lens.tab !== 'history') {
      params.set('lens', lens.tab)
      params.set('exportIndustry', lens.exporter)
      params.set('originIndustry', lens.source)
      if (lens.origin) params.set('origin', lens.origin)
      if (lens.industryOnly) params.set('rankBy', 'industry')
      if (lens.limit !== 5) params.set('origins', String(lens.limit))
    }
    if (section === 'lab') {
      params.set('case', lab)
      if (saved) params.set('pin', saved)
    }
    if (section === 'supply') {
      const { year, product, side, partner, extra, tab } = filters
      params.set('sy', String(year))
      params.set('hs', product)
      params.set('side', side)
      params.set('peer', partner)
      params.set('tab', String(tab))
      if (extra) params.set('union', extra)
    }
    const home =
      !name && !section && !profile && metric === 'tradePct' && year === 2024 &&
      !compare && direction === 'imports' && !lines && count === 5
    const url = location.pathname + (home ? '' : '?' + params) + location.hash
    if (url !== location.pathname + location.search + location.hash)
      history.replaceState(null, '', url)
  }, [
    name,
    metric,
    year,
    direction,
    compare,
    pair,
    target,
    lines,
    count,
    profile,
    observation,
    benchmark,
    brief,
    section,
    bloc,
    lens,
    filters,
    lab,
    saved,
  ])

  return (
    <>
      <header>
        <button className="skipTools" onClick={() => {
          const content = document.querySelector<HTMLElement>('#root > main:not([hidden]), #root > article')
          if (content) {
            content.tabIndex = -1
            content.focus()
          }
        }}>Skip to content</button>
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="Nexus home · World map">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path d="M4 29V8L31 28V7M4 29L31 7" stroke="currentColor" strokeWidth="3.5" />
            {[
              [4, 29],
              [31, 7],
              [4, 8],
              [31, 28],
            ].map(([x, y]) => (
              <circle key={x + y * 100} cx={x} cy={y} r="4" fill="currentColor" />
            ))}
          </svg>
          NEXUS
        </a>
        <nav ref={tools} aria-label="Nexus tools">
          <button aria-pressed={!methods && !section} onClick={backToMap}>
            Global explorer
          </button>
          <button
            aria-pressed={!methods && section === 'supply'}
            onClick={() => openSection('supply')}
          >
            Supply chains
          </button>
          <button aria-pressed={!methods && section === 'blocs'} onClick={() => openSection('blocs')}>
            Economic blocs
          </button>
          <button aria-pressed={!methods && section === 'tiva'} onClick={() => openSection('tiva')}>
            Trade in Value Added
          </button>
          <button aria-pressed={!methods && section === 'lab'} onClick={() => startLab()}>
            Scenario Laboratory
          </button>
          <button aria-pressed={methods} onClick={() => showMethods(true)}>
            Methodology
          </button>
          <button aria-pressed={!methods && section === 'agent'} onClick={() => openSection('agent')}>
            Trade Analyst Agent
          </button>
          <span className="toolLine" aria-hidden="true" />
        </nav>
        <Search
          entries={entries}
          choose={(area) => {
            reset((n) => n + 1)
            choose(area)
          }}
        />
      </header>
      <Suspense fallback={<main role="status">Loading tool…</main>}>
      {!methods && section === 'agent' && <Agent />}
      {methods && <Methods back={profile || section ? () => showMethods(false) : backToMap} />}
      {!methods &&
        section && section !== 'agent' &&
        (refs.error || manifest.error ? (
          <main>
            <div role="alert">
              Directory unavailable. <button onClick={() => retry(attempt + 1)}>Retry</button>
            </div>
          </main>
        ) : meta && refs.data ? (
          section === 'blocs' ? (
            <Suspense fallback={<main role="status">Loading economic blocs…</main>}>
              {bloc ? <Blocs meta={meta} names={names} entries={entries} entry={entry} c={bloc}
                update={setBloc} choose={choose} profile={(area) => {
                  setObservation(bloc.year)
                  openProfile(area)
                  window.scrollTo(0, 0)
                }} /> : <main><div role="alert">Invalid group, product or year in this link.{' '}
                  <button onClick={() => setBloc(defaults)}>Reset economic blocs</button></div></main>}
            </Suspense>
          ) : section === 'lab' ? (
            <Laboratory
              meta={meta}
              entries={entries}
              names={names}
              raw={lab}
              saved={saved}
              pin={setSaved}
              update={updateCase}
              notice={notice}
              navigate={(code, s, research) => {
                const area = names[code]
                if (research === 'profile') {
                  setObservation(s.year)
                  openProfile(area)
                  window.scrollTo(0, 0)
                  return
                }
                const other =
                  s.mode === 'pair' && code === s.peers[0]
                    ? s.targets[0]
                    : s.peers.find((k) => k !== code)
                setFilters({
                  year: s.year,
                  product: s.product,
                  extra: s.extra,
                  partner: other ?? '',
                  side: s.mode === 'demand' ? 'exports' : 'imports',
                  tab: research === 'suppliers' ? 2 : 0,
                })
                select(area)
                openSection('supply')
              }}
            />
          ) : section === 'supply' ? (
            <Strategy
              simulate={startLab}
              entry={entry}
              entries={entries}
              meta={meta}
              choose={choose}
              names={names}
              filter={filters}
              update={setFilters}
              profile={openProfile}
            />
          ) : (
            <ValueAdded entry={entry} entries={entries} choose={choose} lens={lens} update={setLens} />
          )
        ) : (
          <main>
            <p role="status">Loading directory…</p>
          </main>
        ))}
      {!section &&
        profile &&
        !methods &&
        (meta && entry && refs.data ? (
          brief && entry.code ? (
            <Suspense fallback={<main role="status">Preparing briefing…</main>}>
              <Briefing
                code={entry.code}
                meta={meta}
                names={names}
                year={observation}
                setYear={setObservation}
                config={brief}
                update={setBrief}
                lab={lab}
              />
            </Suspense>
          ) : <Profile
            createReport={() => setBrief('1')}
            meta={meta}
            entry={entry}
            entries={entries}
            names={names}
            year={observation}
            setYear={setObservation}
            benchmark={benchmark}
            setBenchmark={setBenchmark}
            initialDirection={direction}
            research={(key) => {
              if (key === 'supply')
                setFilters({
                  ...filters,
                  year: meta.baci.years[observation] ? observation : 2024,
                  tab: 0,
                })
              openSection(key)
            }}
            back={backToMap}
            mapPair={(side, code) => {
              setYear(observation)
              setBase(0)
              setDirection(side)
              setMetric(side === 'imports' ? 'from' : 'to')
              setTarget(code)
              setLines(true)
              backToMap()
            }}
          />
        ) : (
          <main>
            {refs.loading || manifest.loading ? (
              <p className="dataSkeleton" role="status">Loading profile…</p>
            ) : (
              <div role="alert">
                Profile unavailable. <button onClick={() => retry(attempt + 1)}>Retry</button>
                <button onClick={backToMap}>Back to map</button>
              </div>
            )}
          </main>
        ))}
      </Suspense>
      <main hidden={!!section || methods || profile}>
        <section className="toolbar" aria-label="Map controls">
          <label>
            Indicator
            <select value={metric} onChange={(e) => switchMetric(e.target.value as Metric)}>
              {groups.map(([label, keys]) => (
                <optgroup key={label} label={label}>
                  {keys.map((k) => (
                    <option key={k} value={k}>
                      {metrics[k]}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          {pair && (
            <label>
              {metric === 'from' ? 'Supplier' : 'Destination'}
              <select value={partner} onChange={(e) => setTarget(e.target.value)}>
                {partners.map((e) => (
                  <option key={e.code} value={e.code}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!geo && (
            <>
              <label>
                Year
                <select
                  value={year}
                  onChange={(e) => {
                    const y = +e.target.value
                    setYear(y)
                    if (y === base) setBase(0)
                  }}
                >
                  {years.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                Compare with
                <select value={compare} onChange={(e) => setBase(+e.target.value)}>
                  <option value="0">Off</option>
                  {years
                    .filter((y) => y !== year)
                    .map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                </select>
              </label>
              <button
                className="lineToggle"
                aria-pressed={lines && !!book}
                disabled={!book}
                title="Select an economy with BACI trade in 2022–2024"
                onClick={() => setLines(!lines)}
              >
                <svg
                  viewBox="0 0 24 18"
                  width="22"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M3 14Q9 -5 21 8" />
                  <circle cx="3" cy="15" r="2" />
                  <circle cx="21" cy="8" r="2" />
                </svg>
                Trade links
              </button>
            </>
          )}
        </section>
        {errors.length > 0 && (
          <div role="alert" className="dataAlert">
            <div>
              <strong>Could not load or verify {errors.join(', ')}.</strong>
              <span> Check your connection and try again. Your selections will stay in place.</span>
            </div>
            <button onClick={() => retry(attempt + 1)}>Retry</button>
          </div>
        )}
        <div className="workspace">
          <section className="mapArea" aria-label="Global explorer">
            <div className="mapHead">
              {!entry && <h1 className="sr">Nexus global trade explorer</h1>}
              <div className="kicker">
                {scope(metric)} {period && ' / ' + period}
              </div>
              <h2>{compare ? 'Change in ' + title[0].toLowerCase() + title.slice(1) : title}</h2>
              <div className="byline" role="status" aria-atomic="true">
                {geo ? 'Select an economy to explore' : mapFailed ? (
                  <span className="mapFailed">Map data unavailable · {source}</span>
                ) : loading ? 'Loading observations…' : (
                  <>
                    <strong>{covered} economies with data</strong> · {source}
                    {bac && provisional && <span className="provisionalYear"> · 2024 provisional</span>}
                    {!entry && ' · Select an economy to explore'}
                  </>
                )}
              </div>
              <Guide topic="map">
                {!geo && !loading && !mapFailed && (
                  <div className="coverageSummary">
                    <h3>{title} · {period}</h3>
                    <dl>
                      <div><dt>On the map</dt><dd>{covered - searchOnly}</dd></div>
                      <div><dt>Search only</dt><dd>{searchOnly}</dd></div>
                    </dl>
                    <p>
                      {compare ? 'Only economies with data in both years count. ' : ''}
                      {searchOnly > 0 && 'Some economies have no separate map shape. Find them by name or code. '}
                      {pair ? 'A missing trade record does not prove zero trade.' : 'Grey means no usable figure. A reported zero counts as data.'}
                    </p>
                  </div>
                )}
              </Guide>
            </div>
            <World
              selected={entry}
              colors={colors}
              arcs={arcs}
              hints={hints}
              caption={caption}
              choose={select}
              reset={resetView}
              resetId={resetId}
            />
            <div className="mapFoot">
              {lines && book && (
                <div className="linkNote">
                  {year} BACI{year === 2024 ? ' provisional' : ''} ·{' '}
                  {direction === 'imports'
                    ? 'Suppliers → ' + entry?.name
                    : entry?.name + ' → markets'}{' '}
                  · {arcs.length}/{candidates.length} links drawn · Width by share · Trade
                  relationships, not shipping routes.
                  {arcs.length < candidates.length ? ' Some areas lack polygons.' : ''}
                </div>
              )}
              {!geo && (
                <div className="legend" aria-label="Colour legend">
                  <div className="between">
                    <b>{legend.unit}</b>
                    <span>
                      <i style={{ background: missing }} />
                      Unavailable
                    </span>
                  </div>
                  <div className="scale">
                    {legend.colors.map((color, i) => (
                      <div key={color} style={{ background: color }}>
                        {i > 0 && <span>{legend.ticks[i - 1]}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="credits">
                <span>
                  {geo
                    ? 'Geographic preview'
                    : source +
                      ' · ' +
                      period +
                      ' · Updated ' +
                      ((bac ? meta?.baci.updated : meta?.wdi.updated) ?? '…')}
                  {availability && !geo && entry && !bac
                    ? ' · BACI updated ' + meta?.baci.updated
                    : ''}
                </span>
                <a href="atlas-license.txt">Natural Earth</a>
              </div>
            </div>
          </section>
          {entry && (
            <Panel
              entry={entry}
              metric={metric}
              year={year}
              base={compare}
              {...read(entry.code)}
              now={now.data}
              partner={partner}
              names={names}
              direction={direction}
              setDirection={changeDirection}
              pick={pick}
              openProfile={() => {
                setObservation(year)
                setBenchmark('')
                showProfile(true)
              }}
              close={() => select('')}
              count={count}
              setCount={setCount}
              loading={loading}
              failed={mapFailed}
              wdiUpdated={meta?.wdi.updated}
            />
          )}
        </div>
      </main>
      <footer className="founder"><Privacy view={methods ? "methods" : section || (profile ? (brief ? "briefing" : "profile") : "explorer")} /><a className="huntBadge" href="https://www.producthunt.com/products/supply-chain-nexus" target="_blank" rel="noopener noreferrer" aria-label="Supply Chain Nexus on Product Hunt (opens in a new tab)">Product Hunt ↗</a><span className="creator">Created by Jerfi Wigley</span></footer>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
