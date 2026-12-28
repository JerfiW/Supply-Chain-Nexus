export const metrics = {
  tradePct: 'Trade openness',
  exportsPct: 'Export dependence',
  importsPct: 'Import dependence',
  goodsTradePct: 'Merchandise openness',
  goodsExportsPct: 'Merchandise exports / GDP',
  goodsImportsPct: 'Merchandise imports / GDP',
  supplierHhi: 'Supplier concentration',
  marketHhi: 'Export-market concentration',
  from: 'Imports from a supplier',
  to: 'Exports to a market',
  geography: 'Geography only',
}
export type Metric = keyof typeof metrics
export type Direction = 'imports' | 'exports'
export type Value = number | null
export type Manifest = {
  schema: number
  files: Record<string, string>
  wdi: { economies: number; columns: string[]; coverage: Record<string, number[]>; updated: string }
  baci: {
    economies: number
    years: Record<string, { pairs: number; usd: number; absent: string[] }>
    updated: string
    provisionalYears: number[]
  }
}
export type Wdi = Record<string, Value[]>
export type Hhi = Record<string, { supplierHhi: number; marketHhi: number }>
export type Matrix = Record<string, Record<string, number>>
export type Book = { partners: Record<string, number>; total: number }
export type Graph = Record<Direction, Record<string, Book>>
export type Period = { columns: string[]; wdi?: Wdi; hhi?: Hhi; graph?: Graph }

export const bilateral = (m: Metric) => m === 'from' || m === 'to'
export const concentration = (m: Metric) => m === 'supplierHhi' || m === 'marketHhi'
export const baci = (m: Metric) => bilateral(m) || concentration(m)
export const scope = (m: Metric) =>
  m === 'geography'
    ? 'Boundaries only'
    : baci(m)
      ? 'BACI · Merchandise'
      : m.startsWith('goods')
        ? 'Merchandise only'
        : 'Goods & services'

export function graph(matrix: Matrix): Graph {
  const books: Graph = { imports: {}, exports: {} }
  function add(side: Direction, code: string, partner: string, usd: number) {
    const book = (books[side][code] ??= { partners: {}, total: 0 })
    book.partners[partner] = usd
    book.total += usd
  }
  for (const [seller, buyers] of Object.entries(matrix)) {
    for (const [buyer, usd] of Object.entries(buyers)) {
      if (!Number.isSafeInteger(usd) || usd <= 0 || seller === buyer) throw Error('Invalid trade record')
      add('imports', buyer, seller, usd)
      add('exports', seller, buyer, usd)
    }
  }
  return books
}

export function share(book: Book | undefined, partner: string): Value {
  const usd = book?.partners[partner]
  return book?.total && usd !== undefined ? (100 * usd) / book.total : null
}

export function value(data: Period, code: string | undefined, metric: Metric, partner: string): Value {
  if (!code || metric === 'geography') return null
  if (metric === 'supplierHhi' || metric === 'marketHhi') return data.hhi?.[code]?.[metric] ?? null
  if (metric === 'from' || metric === 'to') {
    return share(data.graph?.[metric === 'from' ? 'imports' : 'exports'][code], partner)
  }
  return data.wdi?.[code]?.[data.columns.indexOf(metric)] ?? null
}

export const change = (now: Value, base: Value): Value =>
  now === null || base === null ? null : now - base
export function format(v: Value, m: Metric, delta = false) {
  if (v === null) return 'Unavailable'
  const digits = concentration(m) ? 4 : 2
  const suffix = concentration(m) ? '' : delta ? ' pp' : '%'
  if (v !== 0 && Math.abs(v) < 10 ** -digits) return v.toExponential(1) + suffix
  return (delta && v > 0 ? '+' : '') + v.toFixed(digits) + suffix
}
// Reuse formatters across every economy when a slider changes.
const abbreviated = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 })
const dollars = new Intl.NumberFormat('en-US', {
  notation: 'compact', maximumFractionDigits: 2, style: 'currency', currency: 'USD',
})
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
export function compact(v: Value, currency = true) {
  return v === null ? 'Unavailable' : (currency ? dollars : abbreviated).format(v)
}
export const exact = (v: number) => decimal.format(v)

export const missing = '#424e61'
const levels = ['#273e69', '#215986', '#147b9a', '#129eaa', '#41c7b4', '#a1efbf']
const differences = ['#e6964b', '#f3c88a', '#687388', '#54bfcb', '#98e8ff']
export function scale(metric: Metric, comparing: boolean) {
  const hhi = concentration(metric)
  const ticks = comparing
    ? hhi
      ? [-0.05, -0.01, 0.01, 0.05]
      : [-10, -2, 2, 10]
    : hhi
      ? [0.05, 0.1, 0.15, 0.25, 0.5]
      : bilateral(metric)
        ? [1, 5, 10, 20, 40]
        : metric === 'tradePct' || metric === 'goodsTradePct'
          ? [25, 50, 75, 100, 150]
          : [10, 20, 30, 50, 80]
  const colors = comparing ? differences : levels
  const unit = hhi
    ? comparing
      ? 'Change in HHI'
      : 'HHI · 0 to 1'
    : comparing
      ? 'Change · percentage points'
      : bilateral(metric)
        ? metric === 'from'
          ? '% of each economy’s imports'
          : '% of each economy’s exports'
        : '% of GDP'
  return {
    ticks,
    colors,
    unit,
    fill: (v: Value) => (v === null ? missing : colors[ticks.filter((t) => v >= t).length]),
  }
}
