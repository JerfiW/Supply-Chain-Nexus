import {
  graph,
  share,
  change,
  type Graph,
  type Book,
  type Matrix,
  type Direction,
} from './economics'
import { rank } from './profile'
export type Index = {
  schema: number
  dictionary: string
  areas: string[]
  counts: Record<string, number[]>
  files: Record<string, string>
  years: number[]
}
export type Market = { flows: Graph; total: number; exporters: Book; importers: Book }
export function market(matrix: Matrix): Market {
  const flows = graph(matrix)
  const total = Object.values(flows.exports).reduce((s, b) => s + b.total, 0)
  function world(side: Direction): Book {
    return {
      total,
      partners: Object.fromEntries(Object.entries(flows[side]).map(([k, b]) => [k, b.total])),
    }
  }
  return { flows, total, exporters: world('exports'), importers: world('imports') }
}
export function concentration(book?: Book) {
  if (!book?.total) return null
  return Object.values(book.partners).reduce((s, v) => s + (v / book.total) ** 2, 0)
}
export function ratio(book: Book | undefined, n: number) {
  return book?.total
    ? (100 *
        rank(book)
          .slice(0, n)
          .reduce((s, [, v]) => s + v, 0)) /
        book.total
    : null
}
export function relationship(m: Market, seller: string, buyer: string) {
  const outgoing = m.flows.exports[seller],
    incoming = m.flows.imports[buyer]
  const sales = share(outgoing, buyer),
    purchases = share(incoming, seller)
  const position = (book: Book | undefined, key: string) =>
    rank(book).findIndex(([code]) => code === key) + 1 || null
  return {
    supplierRank: position(incoming, seller),
    destinationRank: position(outgoing, buyer),
    value: outgoing?.partners[buyer] ?? null,
    exports: outgoing?.total ?? null,
    imports: incoming?.total ?? null,
    sales,
    purchases,
    gap: change(purchases, sales),
  }
}
export function rca(m: Market, all: Graph | undefined, code: string) {
  const exports = m.flows.exports[code]?.total,
    base = all?.exports[code]?.total
  if (!exports || !base || !all || !m.total) return null
  const world = Object.values(all.exports).reduce((s, b) => s + b.total, 0)
  return exports / base / (m.total / world)
}
export function candidates(m: Market, code: string) {
  return rank(m.exporters).filter(([c]) => c !== code && c !== 'S19')
}
// Eight byte lanes per heading. Keep the 48-bit amount exact without 32-bit bitwise truncation.
export function unpack(
  index: Index,
  heading: string,
  bytes: Uint8Array,
  chosen: Set<string>,
  years: Matrix[],
  detail?: Record<string, Matrix[]>,
) {
  const n = bytes.length / 8
  let pos = 0
  const keys = Object.keys(index.counts)
    .filter((k) => k.startsWith(heading))
    .sort()
  for (const key of keys) {
    index.counts[key].forEach((count, i) => {
      if (chosen.has(key)) {
        for (let j = pos; j < pos + count; j++) {
          const seller = index.areas[bytes[j]],
            buyer = index.areas[bytes[n + j]]
          let amount = 0
          for (let lane = 7; lane >= 2; lane--) amount = amount * 256 + bytes[lane * n + j]
          if (!seller || !buyer || seller === buyer || !Number.isSafeInteger(amount) || amount <= 0)
            throw Error('Product record')
          const row = (years[i][seller] ??= {})
          row[buyer] = (row[buyer] ?? 0) + amount
          if (detail) {
            const product = (detail[key] ??= years.map(() => ({})))
            const sales = (product[i][seller] ??= {})
            if (sales[buyer] !== undefined) throw Error('Duplicate product flow')
            sales[buyer] = amount
          }
        }
      }
      pos += count
    })
  }
  if (pos !== n || !keys.length) throw Error('Product count')
}
export async function loadProducts(
  index: Index,
  codes: string[],
  get: (file: string, sha: string) => Promise<ArrayBuffer>,
  detail?: Record<string, Matrix[]>,
) {
  const headings = [...new Set(codes.map((c) => c.slice(0, 4)))]
  const selected = new Set(codes)
  const matrices: Matrix[] = index.years.map(() => ({}))
  for (const code of selected)
    if (!index.counts[code]?.some(Boolean)) throw Error('Unknown product')
  // Bounded downloads even for a union of two baskets.
  for (let i = 0; i < headings.length; i += 4) {
    await Promise.all(
      headings.slice(i, i + 4).map(async (h) => {
        if (!index.files[h]) throw Error('Missing heading')
        const blob = new Blob([await get('products/' + h + '.bin', index.files[h])])
        const decoded = blob.stream().pipeThrough(new DecompressionStream('gzip'))
        unpack(
          index,
          h,
          new Uint8Array(await new Response(decoded).arrayBuffer()),
          selected,
          matrices,
          detail,
        )
      }),
    )
  }
  return matrices.map(market)
}
