import { baskets, classification, members, scopeLabel } from './commodities'
import { share, type Book, type Direction, type Graph } from './economics'
import { baciCredit, rank } from './profile'
import { concentration, ratio } from './products'

// Immutable v1 keys keep earlier links meaningful if a roster changes.
export const version = 'Nexus fixed rosters v1'
function preset(title: string, codes: string, url: string) {
  return { title, codes: codes.split(' '), url }
}
export const presets: Record<string, ReturnType<typeof preset>> = {
  eu27: preset(
    'EU · 27',
    'AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE',
    'https://european-union.europa.eu/principles-countries-history/eu-countries_en',
  ),
  g7: preset(
    'G7 · 7 economies',
    'CAN FRA DEU ITA JPN GBR USA',
    'https://www.consilium.europa.eu/en/meetings/international-summit/2022/06/26-28/',
  ),
  brics5: preset(
    'BRICS · original five',
    'BRA RUS IND CHN ZAF',
    'https://brics.br/en/about-the-brics',
  ),
  asean10: preset(
    'ASEAN · 2023 members',
    'BRN KHM IDN LAO MYS MMR PHL SGP THA VNM',
    'https://asean.org/wp-content/uploads/2023/07/NEW-FINAL-ASEAN-Annual-Report-2022-2023.pdf',
  ),
  mercosur4: preset(
    'Mercosur · four founders',
    'ARG BRA PRY URY',
    'https://www.mercosur.int/acerca-del-mercosur/paises',
  ),
}
export const custom = (codes: string[]) => 'custom:' + [...new Set(codes)].sort().join(',')
export function roster(key: string) {
  if (Object.hasOwn(presets, key)) return presets[key]
  const raw = key.slice(7)
  const valid = key.startsWith('custom:') && (!raw || /^[A-Z]{3}(,[A-Z]{3}){0,234}$/.test(raw))
  return {
    title: valid ? 'Custom group' : 'Unknown group',
    codes: valid && raw ? [...new Set(raw.split(','))] : [],
    url: '',
  }
}
export const common = (a: string[], b: string[]) => [...new Set(a)].filter((k) => b.includes(k))

export type Choice = {
  a: string
  b: string
  year: number
  product: string
  extra: string
  side: Direction
  focusB: boolean
}
export const defaults: Choice = {
  a: 'eu27',
  b: '',
  year: 2024,
  product: '',
  extra: '',
  side: 'imports',
  focusB: false,
}
export function readChoice(p: URLSearchParams): Choice | null {
  if (p.get('view') !== 'blocs') return defaults
  const a = p.get('bloc') ?? defaults.a,
    b = p.get('against') ?? ''
  const year = p.get('sy') ?? '2024',
    side = p.get('side') ?? 'imports'
  const product = p.get('hs') ?? '',
    extra = p.get('union') ?? ''
  if (
    ![a, ...(b ? [b] : [])].every(
      (k) => Object.hasOwn(presets, k) || k === 'custom:' || roster(k).codes.length,
    ) ||
    !['2022', '2023', '2024'].includes(year) ||
    (side !== 'imports' && side !== 'exports') ||
    (product && !/^\d{6}$/.test(product) && !Object.hasOwn(baskets, product)) ||
    (extra && (!product || !Object.hasOwn(baskets, extra)))
  )
    return null
  return { a, b, year: +year, side, product, extra, focusB: !!b && p.get('focus') === 'b' }
}
export function writeChoice(p: URLSearchParams, c: Choice | null) {
  if (!c) {
    p.set('bloc', 'invalid')
    return
  }
  p.set('bloc', c.a)
  if (c.b) p.set('against', c.b)
  if (c.b && c.focusB) p.set('focus', 'b')
  p.set('sy', String(c.year))
  p.set('side', c.side)
  if (c.product) p.set('hs', c.product)
  if (c.extra) p.set('union', c.extra)
}

export const directions = ['imports', 'exports'] as const
export function analyse(g: Graph, keys: string[], coverage: Set<string>) {
  const group = new Set(keys)
  if (!group.size || [...group].some((k) => k === 'S19' || !coverage.has(k))) return null
  let internal = 0
  const links: { seller: string; buyer: string; usd: number }[] = []
  function external(side: Direction) {
    const book: Book = { partners: {}, total: 0 }
    const gaps: string[] = []
    for (const member of group) {
      const flows = g[side][member]
      if (!flows) {
        gaps.push(member)
        continue
      }
      for (const [partner, value] of Object.entries(flows.partners)) {
        if (group.has(partner)) {
          // The import book mirrors the same directed transaction.
          if (side === 'exports') {
            internal += value
            links.push({ seller: member, buyer: partner, usd: value })
          }
          continue
        }
        book.partners[partner] = (book.partners[partner] ?? 0) + value
        book.total += value
      }
    }
    return {
      book,
      gaps,
      hhi: concentration(book),
      first: ratio(book, 1),
      top3: ratio(book, 3),
      rows: rank(book),
    }
  }
  const imports = external('imports'),
    exports = external('exports')
  links.sort(
    (a, b) => b.usd - a.usd || a.seller.localeCompare(b.seller) || a.buyer.localeCompare(b.buyer),
  )
  return { imports, exports, internal: internal || null, links }
}
export type Result = NonNullable<ReturnType<typeof analyse>>
export type Group = ReturnType<typeof roster> & { result: Result }
export function scope(c: Choice, dict: Record<string, string>) {
  return c.product
    ? [c.product, c.extra]
        .filter(Boolean)
        .map((k) => scopeLabel(k, dict))
        .join(' + ')
    : 'All merchandise'
}

export function blocRows(c: Choice, groups: Group[], names: Record<string, string>, label: string) {
  const rows: (string | number | null)[][] = [
    [
      'Group',
      'Definition',
      'Membership source',
      'Members',
      'Year',
      'Source',
      'Scope',
      'HS22 codes',
      'Flow',
      'Partner',
      'Current USD',
      'External denominator USD',
      'Partner share %',
      'External HHI',
      'Top 1 %',
      'Top 3 %',
      'Members without positive records in this direction',
      'Shared members',
      'Method',
    ],
  ]
  const shared = common(groups[0].codes, groups[1]?.codes ?? []).join(' ')
  for (const [i, g] of groups.entries()) {
    const meta = [
      i ? 'B' : 'A',
      g.title,
      g.url ? version + ' ' + g.url : 'User selection',
      g.codes.map((k) => k + ' ' + names[k]).join(' | '),
      c.year,
      baciCredit(c.year),
      label,
      c.product
        ? members(c.product, c.extra).join(' ') + ' (union v' + classification + ')'
        : 'All',
    ]
    const note =
      'Recorded gross merchandise. Blank amount = unavailable. Internal counted once. External partners include residual S19. Compare groups separately.'
    rows.push([
      ...meta,
      'Internal',
      '',
      g.result.internal,
      null,
      null,
      null,
      null,
      null,
      '',
      shared,
      note,
    ])
    for (const { seller, buyer, usd } of g.result.links)
      rows.push([
        ...meta,
        'Internal detail',
        seller + ' → ' + buyer,
        usd,
        null,
        null,
        null,
        null,
        null,
        '',
        shared,
        'Seller → buyer. Included in Internal. Do not add to the total.',
      ])
    for (const side of directions) {
      const r = g.result[side]
      rows.push([
        ...meta,
        'External ' + side,
        'Total',
        r.book.total || null,
        r.book.total || null,
        null,
        r.hhi,
        r.first,
        r.top3,
        r.gaps.join(' '),
        shared,
        note,
      ])
      for (const [k, usd] of r.rows)
        rows.push([
          ...meta,
          'External ' + side,
          k + ' ' + names[k],
          usd,
          r.book.total,
          share(r.book, k),
          null,
          null,
          null,
          '',
          shared,
          '100 × partner USD / all external ' + side + ' USD. HHI sums squared fractional shares.',
        ])
    }
  }
  return rows
}
