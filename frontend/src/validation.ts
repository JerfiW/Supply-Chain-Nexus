import { graph, type Manifest, type Value } from './economics'
import { fields, isHhi, type Chapters } from './profile'
import { directory } from './geography'

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isCode = (key: string) => /^([A-Z]{3}|S19)$/.test(key)
const isYear = (key: string) => /^[0-9]{4}$/.test(key)
const isHash = (v: unknown) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v)
const isDate = (v: unknown) =>
  typeof v === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(v) &&
  Number.isFinite(Date.parse(v)) && new Date(v).toISOString().startsWith(v)

function isTable<T>(
  raw: unknown,
  valid: (v: unknown, key: string) => v is T,
): raw is Record<string, T> {
  if (!isObject(raw)) return false
  const keys = Object.keys(raw)
  return keys.length > 0 && keys.every(k => isCode(k) && valid(raw[k], k))
}

const required = fields.filter(f => !isHhi(f))
function isManifest(m: unknown): m is Manifest {
  if (!isObject(m) || m.schema !== 1 || !isObject(m.wdi) || !isObject(m.baci) || !isObject(m.files))
    return false
  const { wdi, baci, files } = m
  const { columns, coverage } = wdi
  const { years, provisionalYears } = baci
  return isDate(wdi.updated) && isDate(baci.updated) &&
    isCount(wdi.economies) && isCount(baci.economies) && baci.classification === 'HS22' &&
    isHash(files['economies.json']) && Object.values(files).every(isHash) &&
    Array.isArray(columns) && columns.length === required.length && required.every(k => columns.includes(k)) &&
    isObject(coverage) && Object.hasOwn(coverage, 2024) &&
    Object.entries(coverage).every(([y, counts]) =>
      isYear(y) && isHash(files['wdi-' + y + '.json']) && Array.isArray(counts) &&
      counts.length === columns.length && counts.every(isCount)) &&
    isObject(years) && Object.hasOwn(years, 2024) &&
    Object.entries(years).every(([y, row]) =>
      isYear(y) && isObject(row) && isCount(row.pairs) && row.pairs > 0 &&
      Array.isArray(row.absent) && row.absent.every(k => typeof k === 'string' && isCode(k)) &&
      row.absent.length === new Set(row.absent).size &&
      isCount(row.usd) && row.usd > 0 &&
      ['hhi', 'flows', 'chapters'].every(layer => isHash(files[layer + '-' + y + '.json']))) &&
    Array.isArray(provisionalYears) && provisionalYears.every(y => isCount(y) && Object.hasOwn(years, y))
}

export function metadata(raw: unknown) {
  if (!isManifest(raw)) throw Error('Invalid release metadata')
  return raw
}

export function entries(raw: unknown) {
  if (!isTable(raw, (v, code): v is Parameters<typeof directory>[0][string] =>
    isObject(v) && typeof v.name === 'string' && !!v.name.trim() &&
    (v.numeric === null || typeof v.numeric === 'string') &&
    (v.wdi === undefined || v.wdi === code) && (v.baci === undefined || isCount(v.baci)) &&
    (v.wdi !== undefined || v.baci !== undefined))) throw Error('Invalid economy directory')
  return directory(raw)
}

// Only reconcile the four fields calculated by Nexus. Published WDI trade
// indicators include services and must never be derived from merchandise.
function merchandise(columns: string[]) {
  const index = new Map(columns.map((key, i) => [key, i]))
  return (row: Value[]) => {
    const cell = (key: string) => row[index.get(key) ?? -1]
    const gdp = cell('gdpUsd')
    const x = cell('goodsExportsUsd')
    const m = cell('goodsImportsUsd')
    const pct = (v: Value) => gdp && v !== null ? 100 * v / gdp : null
    const both = x !== null && m !== null
    return cell('goodsExportsPct') === pct(x) && cell('goodsImportsPct') === pct(m) &&
      cell('goodsTradePct') === pct(both ? x + m : null) &&
      cell('goodsBalanceUsd') === (both ? x - m : null)
  }
}

function observations(raw: unknown, wdi: Manifest['wdi'], year: number) {
  const { columns } = wdi
  const coverage = wdi.coverage[year]
  const reconciles = merchandise(columns)
  const counts = columns.map(() => 0)
  if (!isTable(raw, (row): row is Value[] =>
    Array.isArray(row) && row.length === columns.length && row.every((v, i) => {
      if (v === null) return true
      if (!isNumber(v)) return false
      counts[i]++
      // Growth and balances are signed. Trade relative to GDP may exceed 100%.
      return v >= 0 || columns[i] === 'growthPct' || columns[i] === 'goodsBalanceUsd'
    }) && reconciles(row)) ||
    Object.keys(raw).length !== wdi.economies || counts.some((n, i) => n !== coverage[i]))
    throw Error('Invalid WDI observations or coverage')
  return raw
}

const isIndex = (v: unknown) => isNumber(v) && v >= 0 && v <= 1
function scores(raw: unknown, economies: number, absent: string[]) {
  if (!isTable(raw, (row): row is { supplierHhi: number; marketHhi: number } =>
    isObject(row) && isIndex(row.supplierHhi) && isIndex(row.marketHhi)) ||
    Object.keys(raw).length !== economies - absent.length || absent.some(k => Object.hasOwn(raw, k)))
    throw Error('Invalid partner concentration')
  return raw
}

function flows(raw: unknown, expected: { pairs: number; usd: number }) {
  let pairs = 0
  let usd = 0
  if (!isTable(raw, (buyers): buyers is Record<string, number> =>
    isTable(buyers, (amount): amount is number => {
      if (!isCount(amount)) return false
      pairs++
      usd += amount
      return true
    })) || pairs !== expected.pairs || usd !== expected.usd) throw Error('Invalid bilateral totals')
  // graph also checks direction, self-trade and strictly positive recorded flows.
  return graph(raw)
}

function products(raw: unknown, expected: number): Chapters {
  if (!isObject(raw) || !Array.isArray(raw.chapters)) throw Error('Missing HS chapters')
  const { chapters } = raw
  if (chapters.length !== 97 || new Set(chapters).size !== chapters.length ||
    !chapters.every(k => typeof k === 'string' && /^[0-9]{2}$/.test(k) && !['00', '77', '98'].includes(k)))
    throw Error('Invalid HS22 chapter set')
  function side(rows: unknown) {
    let total = 0
    if (!isTable(rows, (row): row is Value[] =>
      Array.isArray(row) && row.length === chapters.length && row.every(v => {
        if (v === null) return true
        if (!isCount(v)) return false
        total += v
        return true
      })) || total !== expected) throw Error('Invalid chapter totals')
    return rows
  }
  return { chapters, imports: side(raw.imports), exports: side(raw.exports) }
}

// Both single periods and history validate on cache fill, never on map interaction.
export function readers(m: Manifest | undefined, year: number) {
  function baci() {
    const expected = m?.baci.years[year]
    if (!expected) throw Error('Missing BACI year')
    return expected
  }
  return {
    annual(raw: unknown) {
      if (!m?.wdi.coverage[year]) throw Error('Missing WDI year')
      return observations(raw, m.wdi, year)
    },
    scores(raw: unknown) {
      if (!m) throw Error('Missing release')
      return scores(raw, m.baci.economies, baci().absent)
    },
    flows: (raw: unknown) => flows(raw, baci()),
    products: (raw: unknown) => products(raw, baci().usd),
  }
}
