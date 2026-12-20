import snapshot from './snapshot.json'
import {
  compact,
  exact,
  format,
  share,
  type Book,
  type Direction,
  type Period,
  type Value,
} from './economics'

export const indicators = {
  gdpUsd: 'Nominal GDP',
  population: 'Population',
  gdpPerCapitaUsd: 'GDP per person',
  growthPct: 'Real GDP growth',
  exportsPct: 'Exports / GDP · goods & services',
  importsPct: 'Imports / GDP · goods & services',
  tradePct: 'Trade openness · goods & services',
  goodsExportsUsd: 'Merchandise exports',
  goodsImportsUsd: 'Merchandise imports',
  goodsBalanceUsd: 'Merchandise balance',
  goodsExportsPct: 'Merchandise exports / GDP',
  goodsImportsPct: 'Merchandise imports / GDP',
  goodsTradePct: 'Merchandise openness',
  supplierHhi: 'Supplier concentration',
  marketHhi: 'Export-market concentration',
}
export type Field = keyof typeof indicators
export const fields = Object.keys(indicators) as Field[]
export const isHhi = (field: Field) => field.endsWith('Hhi')
export function unit(field: Field) {
  if (isHhi(field)) return 'HHI · 0 to 1'
  if (field === 'population') return 'people'
  if (field === 'growthPct') return 'annual %'
  if (field === 'gdpPerCapitaUsd') return 'current USD per person'
  return field.endsWith('Pct') ? '% of GDP' : 'current USD'
}
export function observation(p: Period, code: string, field: Field): Value {
  if (field === 'supplierHhi' || field === 'marketHhi') return p.hhi?.[code]?.[field] ?? null
  return p.wdi?.[code]?.[p.columns.indexOf(field)] ?? null
}
export function display(v: Value, field: Field, full = false) {
  if (v === null) return 'Unavailable'
  if (field.endsWith('Pct') || isHhi(field)) return format(v, isHhi(field) ? 'supplierHhi' : 'tradePct')
  if (full || field === 'gdpPerCapitaUsd') return (field === 'population' ? '' : '$') + exact(v)
  return compact(v, field !== 'population')
}
export const rank = (book?: Book) =>
  Object.entries(book?.partners ?? {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
export const sizes = [1, 3, 5, 10]
export function exposure(p: Period, code: string, direction: Direction) {
  const book = p.graph?.[direction][code]
  const ranked = rank(book)
  const hhi = observation(p, code, direction === 'imports' ? 'supplierHhi' : 'marketHhi')
  return {
    leader: ranked[0]?.[0],
    total: book?.total ?? null,
    ratios: sizes.map((n) =>
      book?.total
        ? (100 * ranked.slice(0, n).reduce((sum, [, amount]) => sum + amount, 0)) / book.total
        : null,
    ),
    hhi,
    effective: hhi && hhi > 0 ? 1 / hhi : null,
  }
}
export function bilateralStats(p: Period, code: string, partner: string, side: Direction) {
  const imports = p.graph?.imports[code]?.partners[partner]
  const exports = p.graph?.exports[code]?.partners[partner]
  const reverse = side === 'imports' ? 'exports' : 'imports'
  return {
    balance: imports === undefined || exports === undefined ? null : exports - imports,
    reverse,
    reverseShare: share(p.graph?.[reverse][partner], code),
    reverseTotal: p.graph?.[reverse][partner]?.total ?? null,
  }
}
export function partnerExposure(p: Period, code: string, side: Direction) {
  return rank(p.graph?.[side][code])
    .map(([key]) => ({
      key,
      ...bilateralStats(p, code, key, side),
    }))
    .filter((row) => row.reverseShare !== null)
    .sort((a, b) => b.reverseShare! - a.reverseShare!)
}
export type Chapters = { chapters: string[] } & Record<Direction, Record<string, Value[]>>
export function chapterBook(
  data: Chapters | undefined,
  code: string,
  side: Direction,
): Book | undefined {
  const row = data?.[side][code]
  if (!data || !row) return
  const book: Book = { total: 0, partners: {} }
  row.forEach((amount, i) => {
    if (amount !== null) {
      book.partners[data.chapters[i]] = amount
      book.total += amount
    }
  })
  return book
}
export type Annual = Period & { year: number; products?: Chapters }
export const bacYears = [2022, 2023, 2024]
export function source(field: Field, year: number) {
  return isHhi(field)
    ? baciCredit(year)
    : `The World Bank: World Development Indicators: national statistical offices, central banks, OECD, World Bank staff, WTO, UN and Eurostat. Updated ${snapshot.wdi.updated} · Nexus aligned annual observations and derived merchandise ratios and balance. Retain credits, terms and this acknowledgement requirement downstream. https://www.worldbank.org/ext/en/legal/terms-conditions/datasets · https://creativecommons.org/licenses/by/4.0/`
}
export const baciCredit = (year: number) =>
  'CEPII BACI HS22 V202601, updated 2026-01-30 · Gaulier and Zignago (2010) · Nexus calculations' +
  (year === 2024 ? ' · provisional' : '')
export function productHhi(book?: Book) {
  return book?.total ? Object.values(book.partners).reduce((s, v) => s + (v / book.total) ** 2, 0) : null
}
type Cell = string | number | null
export function csv(rows: Cell[][]) {
  function encode(v: Cell) {
    if (typeof v !== 'string') return v ?? ''
    const safe = /^[=+@\-\t\r]/.test(v) ? "'" + v : v
    return '"' + safe.replaceAll('"', '""') + '"'
  }
  return rows.map((row) => row.map(encode).join(',')).join('\r\n')
}
export function download(name: string, rows: Cell[][]) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv(rows)], { type: 'text/csv;charset=utf-8' }))
  link.href = url
  link.download = 'nexus-' + name + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function overviewRows(
  data: Period,
  year: number,
  codes: string[],
  names: Record<string, string>,
) {
  const rows: Cell[][] = [
    ['Economy', 'Code', 'Year', 'Measure', 'Unit', 'Value (blank = unavailable)', 'Source'],
  ]
  for (const code of codes) {
    for (const field of fields) {
      if (isHhi(field) && !bacYears.includes(year)) continue
      rows.push([
        names[code],
        code,
        year,
        indicators[field],
        unit(field),
        observation(data, code, field),
        source(field, year),
      ])
    }
    if (bacYears.includes(year))
      for (const side of ['imports', 'exports'] as const) {
        const x = exposure(data, code, side)
        const row = (label: string, unit: string, v: Cell) =>
          rows.push([names[code], code, year, side + ' · ' + label, unit, v, baciCredit(year)])
        row('Recorded total', 'current USD', x.total)
        row('Largest partner', 'area code', x.leader ?? null)
        row('Effective partners', 'equivalent count', x.effective)
        x.ratios.forEach((r, i) => row('Top ' + sizes[i], '% of recorded ' + side, r))
      }
  }
  return rows
}
