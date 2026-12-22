import { baskets, classification, members } from './commodities'
import { baciCredit } from './profile'
import type { Graph, Value } from './economics'
import type { Index } from './products'

export const modes = {
  supply: 'Export restriction',
  demand: 'Reduced foreign demand',
  pair: 'Bilateral disruption',
}
export type Scenario = {
  mode: keyof typeof modes
  targets: string[]
  peers: string[]
  all: boolean
  direction: 'both' | 'forward' | 'reverse'
  product: string
  extra: string
  year: number
  severity: number
  recovery: number
  months: number
}
export const example: Scenario = {
  mode: 'supply',
  targets: ['DEU'],
  peers: ['CHN'],
  all: false,
  direction: 'both',
  product: '850760',
  extra: '',
  year: 2024,
  severity: 50,
  recovery: 30,
  months: 12,
}
export const unique = (ids: string[]) => [...new Set(ids)]
const integer = (x: number, min: number, max: number) => Number.isInteger(x) && x >= min && x <= max
const validRates = (s: Scenario) =>
  integer(s.months, 1, 12) && integer(s.severity, 0, 100) && integer(s.recovery, 0, 100)

// Version the link separately from the publication. Only fixed fields are reconstructed.
export function encode(s: Scenario) {
  return [
    'v1',
    s.mode,
    s.year,
    s.product,
    s.extra,
    s.peers.join(','),
    s.targets.join(','),
    +s.all,
    s.direction,
    s.severity,
    s.recovery,
    s.months,
  ].join('~')
}
export function decode(raw: string): Scenario | null {
  const [
    v,
    mode,
    year,
    product,
    extra,
    peers,
    targets,
    all,
    direction,
    severity,
    recovery,
    months,
  ] = raw.split('~')
  if (
    v !== 'v1' ||
    !Object.hasOwn(modes, mode) ||
    !peers ||
    !targets ||
    !['forward', 'reverse', 'both'].includes(direction)
  )
    return null
  const s: Scenario = {
    mode: mode as Scenario['mode'],
    product,
    extra,
    peers: unique(peers.split(',')),
    targets: unique(targets.split(',')),
    all: all === '1',
    direction: direction as Scenario['direction'],
    year: +year,
    severity: +severity,
    recovery: +recovery,
    months: +months,
  }
  return encode(s) === raw && validRates(s) ? s : null
}
export function valid(s: Scenario, reporters: string[], index: Index) {
  if (
    !validRates(s) ||
    !Object.hasOwn(modes, s.mode) ||
    !index.years.includes(s.year) ||
    !s.targets.length ||
    !s.peers.length ||
    !s.targets.every((k) => reporters.includes(k)) ||
    !s.peers.every((k) => reporters.includes(k) || k === 'S19')
  )
    return false
  if (
    s.mode === 'pair' &&
    (s.all ||
      s.peers.length !== 1 ||
      s.targets.length !== 1 ||
      s.peers[0] === 'S19' ||
      !['forward', 'reverse', 'both'].includes(s.direction))
  )
    return false
  if (!s.all && s.targets.length === 1 && s.peers.length === 1 && s.targets[0] === s.peers[0])
    return false
  if (!Object.hasOwn(baskets, s.product) && !/^\d{6}$/.test(s.product)) return false
  if (s.extra && (!Object.hasOwn(baskets, s.extra) || s.extra === s.product)) return false
  return members(s.product, s.extra).every(
    (k) => index.counts[k]?.[index.years.indexOf(s.year)] > 0,
  )
}

export function account(annual: Value, total: Value, s: Scenario) {
  if (
    !validRates(s) ||
    [annual, total].some((n) => n !== null && (!Number.isFinite(n) || n < 0)) ||
    (annual !== null && total !== null && annual > total)
  )
    throw Error('Inconsistent scenario inputs')
  const period = (v: Value) => (v === null ? null : v * (s.months / 12))
  const affected = period(annual),
    reference = period(total)
  const gross = affected === null ? null : affected * (s.severity / 100)
  const recovered = gross === null ? null : gross * (s.recovery / 100)
  const net = gross === null || recovered === null ? null : gross - recovered
  const percent =
    !reference || net === null ? null : net === reference ? 100 : (100 * net) / reference
  const remaining = reference === null || net === null ? null : reference - net
  return { annual, total, affected, reference, gross, recovered, net, percent, remaining }
}
export type Amounts = ReturnType<typeof account>
export type Row = Amounts & { code: string; partners: string[]; links: number }
export const sideOf = (s: Scenario) => (s.mode === 'demand' ? 'exports' : 'imports')

export function calculate(s: Scenario, graph: Graph, reporters: string[]) {
  const side = sideOf(s)
  const peers = unique(s.peers)
  const targets = unique(s.targets)
  function row(code: string, partners: string[]): Row {
    const book = graph[side][code]
    const values = partners.map((k) => book?.partners[k]).filter((v) => v !== undefined)
    const amount = values.length ? values.reduce((a, b) => a + b, 0) : null
    return { code, partners, links: values.length, ...account(amount, book?.total ?? null, s) }
  }
  const bilateral = s.mode === 'pair'
  const world = bilateral
    ? [
        ...(s.direction !== 'reverse' ? [row(targets[0], peers)] : []),
        ...(s.direction !== 'forward' ? [row(peers[0], targets)] : []),
      ]
    : unique(reporters).map((k) => row(k, peers))
  const rows = bilateral || s.all ? world : world.filter((r) => targets.includes(r.code))
  function sum(key: 'annual' | 'total') {
    return rows.reduce<Value>((sum, r) => (r[key] === null ? sum : (sum ?? 0) + r[key]), null)
  }
  return { rows, world, ...account(sum('annual'), sum('total'), s) }
}
export type Outcome = ReturnType<typeof calculate>
export function evaluate(
  s: Scenario,
  graph: Graph,
  detail: Record<string, Graph>,
  reporters: string[],
) {
  const result = calculate(s, graph, reporters)
  const breakdown = members(s.product, s.extra).map((code) => ({
    code,
    ...calculate(s, detail[code], reporters),
  }))
  for (const field of ['annual', 'total'] as const) {
    if (breakdown.reduce((a, r) => a + (r[field] ?? 0), 0) !== (result[field] ?? 0))
      throw Error('Product mismatch')
  }
  // Show the individual contributing links. Keep missing pairs explicit and exclude self-links.
  const side = sideOf(s)
  const links = result.rows.flatMap((r) =>
    r.partners
      .filter((k) => k !== r.code)
      .map((k) => {
        const annual = graph[side][r.code]?.partners[k] ?? null
        return {
          code: r.code,
          partner: k,
          seller: side === 'imports' ? k : r.code,
          buyer: side === 'imports' ? r.code : k,
          ...account(annual, r.total, s),
        }
      }),
  )
  return { ...result, breakdown, links }
}
export type Report = ReturnType<typeof evaluate>

export const columns = [
  'Case',
  'Scope',
  'Reporter(s)',
  'Partner(s)',
  'Direction of reporter trade',
  'Shock',
  'Year',
  'Selection',
  'Extra group',
  'Unique HS22 codes',
  'Classification',
  'Months',
  'Severity %',
  'Recovery %',
  'Annual affected USD',
  'Annual relevant USD',
  'Period affected USD',
  'Period relevant USD',
  'Gross disruption USD',
  'Assumed recovery USD',
  'Direct shortfall USD',
  'Shortfall % of period relevant',
  'Remaining relevant USD after this row alone',
  'Source',
  'Model and assumptions',
  'Affected share % of reference',
]
export function reportRows(s: Scenario, result: Report, label: string) {
  const codes = members(s.product, s.extra)
  const targets = result.rows.map((r) => r.code).join(' | ')
  const partnersInScope = unique(result.rows.flatMap((r) => r.partners))
  function line(
    scope: string,
    r: Amounts,
    reporter = targets,
    partners = partnersInScope,
    items = codes,
  ) {
    return [
      label,
      scope,
      reporter,
      partners.join(' | '),
      sideOf(s),
      modes[s.mode] +
        (s.mode === 'pair'
          ? ' (' +
            (s.direction === 'reverse'
              ? s.targets[0] + ' to ' + s.peers[0]
              : s.peers[0] +
                (s.direction === 'both' ? ' both ways with ' : ' to ') +
                s.targets[0]) +
            ')'
          : ''),
      s.year,
      s.product,
      s.extra,
      items.join(' | '),
      classification,
      s.months,
      s.severity,
      s.recovery,
      r.annual,
      r.total,
      r.affected,
      r.reference,
      r.gross,
      r.recovered,
      r.net,
      r.percent,
      r.remaining,
      baciCredit(s.year),
      'Hypothetical direct exposure v1. Current USD. Uniform annual flow times months/12. Gross = affected x severity. Recovery assumed on gross. Reference includes all recorded partners including residuals. Blank = unavailable. Do not add across scopes or sum repeated link denominators. No GDP or price forecast.',
      r.annual === null || !r.total ? null : (100 * r.annual) / r.total,
    ]
  }
  return [
    line('Selected total', result),
    ...result.rows.map((r) => line('Economy', r, r.code, r.partners)),
    ...result.links.map((r) => line('Single link contribution', r, r.code, [r.partner])),
    ...result.breakdown.map((r) => line('Product', r, targets, partnersInScope, [r.code])),
    ...result.world
      .filter((r) => !result.rows.includes(r))
      .map((r) => line('Outside selection, hypothetical only', r, r.code, r.partners)),
  ]
}
export function sensitivity(s: Scenario, annual: Value, total: Value) {
  return [...new Set([0, 25, 50, 75, 100, s.recovery])].sort((a,b)=>a-b)
    .map(recovery => ({recovery, ...account(annual, total, {...s, recovery})}))
}
