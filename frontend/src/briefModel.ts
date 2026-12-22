import { baskets, classification, members, scopeLabel } from './commodities'
import { share, type Graph, type Period, type Value } from './economics'
import {
  baciCredit,
  indicators,
  observation,
  productHhi,
  rank,
  source,
  unit,
  type Annual,
  type Field,
} from './profile'
import { calculate, modes, sideOf, type Scenario } from './scenarios'
import snapshot from './snapshot.json'

export type Options = {
  history: boolean
  partners: boolean
  peer: string
  product: string
  extra: string
  activity: string
  scenario: boolean
}
export const standard: Options = {
  history: true,
  partners: true,
  peer: '',
  product: '',
  extra: '',
  activity: '_T',
  scenario: false,
}
export function encodeBrief(o: Options) {
  return ['v1', +o.history, +o.partners, o.peer, o.product, o.extra, o.activity, +o.scenario].join(
    '~',
  )
}
export function decodeBrief(key: string): Options | null {
  if (key === '1') return standard
  const [, h, p, peer, product, extra, activity, s] = key.split('~')
  const o = {
    history: h === '1',
    partners: p === '1',
    peer,
    product,
    extra,
    activity,
    scenario: s === '1',
  }
  if (
    encodeBrief(o) !== key ||
    (peer && (!o.partners || !/^[A-Z0-9]{3}$/.test(peer))) ||
    (product && !/^\d{6}$/.test(product) && !Object.hasOwn(baskets, product)) ||
    (extra && (!product || extra === product || !Object.hasOwn(baskets, extra))) ||
    (activity && !/^(_T|[A-Z]\d{0,2})$/.test(activity))
  )
    return null
  return o
}
export const tivaSource =
  'OECD (2026), Trade in Value Added (TiVA), Principal Indicators, OECD Data Explorer. Accessed ' +
  snapshot.tiva.retrieved +
  '. Nexus selected and reformatted estimates. Retain OECD acknowledgement in all sublicences and require each recipient to pass this obligation on. https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html · https://www.oecd.org/en/about/terms-conditions.html'
export const baciSource = (year: number) =>
  baciCredit(year) +
  ' · Etalab 2.0 · https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37 · https://www.data.gouv.fr/pages/legal/licences/etalab-2-0'
export const bankSource = source('gdpUsd', 2024)
export const limitation =
  'Unavailable means missing or outside coverage. A missing trade record cannot establish independence. Gross trade and modelled value added are separate measures. No GDP, employment or welfare losses are predicted.'
export type Line = {
  label: string
  value: Value
  unit: string
  year: number
  partner?: string
  share?: Value
  denominator?: Value
}
export type Block = {
  title: string
  by: string
  credit: string
  note: string
  lines: Line[]
  kind?: 'history' | 'partners' | 'scenario' | 'product' | 'tiva'
}
type Names = Record<string, string>
export function economy(p: Period, code: string, year: number): Block {
  const fields: Field[] = [
    'gdpUsd',
    'population',
    'gdpPerCapitaUsd',
    'growthPct',
    'exportsPct',
    'importsPct',
    'tradePct',
    'goodsExportsUsd',
    'goodsImportsUsd',
    'goodsBalanceUsd',
  ]
  return {
    title: 'Economy and trade',
    by: 'World Bank WDI',
    credit: bankSource,
    note: 'GDP measures domestic production. Openness is exports plus imports of goods and services divided by GDP. Merchandise excludes services. Balance is exports minus imports.',
    lines: fields.map((f) => ({
      label: indicators[f],
      year,
      unit: unit(f),
      value: observation(p, code, f),
    })),
  }
}
export function history(rows: Annual[], code: string): Block {
  return {
    title: 'Trade openness',
    kind: 'history',
    by: 'World Bank WDI',
    credit: bankSource,
    note: 'Goods and services as a share of GDP. Each row uses its own observation year.',
    lines: rows.map((p) => ({
      label: indicators.tradePct,
      year: p.year,
      unit: unit('tradePct'),
      value: observation(p, code, 'tradePct'),
    })),
  }
}
export function trade(
  g: Graph | undefined,
  code: string,
  names: Names,
  year: number,
  peer = '',
  selection = '',
): Block {
  const lines: Line[] = []
  for (const side of ['imports', 'exports'] as const) {
    const book = g?.[side][code]
    const label = side === 'imports' ? 'Imports' : 'Exports'
    const partner = side === 'imports' ? 'Supplier' : 'Destination'
    lines.push({ label: label + ' · total', unit: 'current USD', value: book?.total ?? null, year })
    const top = rank(book)
      .slice(0, selection ? 1 : 3)
      .map(([k]) => k)
    if (peer && !top.includes(peer)) top.push(peer)
    for (const k of top)
      lines.push({
        label: partner + ' · ' + names[k],
        partner: k,
        unit: 'current USD',
        year,
        value: book?.partners[k] ?? null,
        share: share(book, k),
        denominator: book?.total ?? null,
      })
    lines.push({ label: partner + ' HHI', unit: 'index 0–1', value: productHhi(book), year })
  }
  return {
    title: selection ? 'Strategic product' : 'Trading partners',
    kind: selection ? 'product' : 'partners',
    by: 'CEPII BACI HS22' + (year === 2024 ? ' · provisional' : ''),
    credit: baciSource(year),
    lines,
    note:
      ((selection && selection + ' · Leading partner in each direction.') ||
        'All merchandise · Top three per direction where available.' +
          (peer ? ' Includes ' + names[peer] + ' for comparison.' : '')) +
      ' Each share uses total recorded imports or exports for these goods, including residual areas (S19). HHI sums squared partner fractions. Higher means more concentrated.',
  }
}
export function tivablock(row: number[] | undefined, activity: string, year: number): Block {
  const labels = [
    'Gross exports · EXGR',
    'Domestic content · EXGR_DVA',
    'Foreign content · EXGR_FVA',
    'Foreign share · EXGR_FVA',
  ]
  return {
    kind: 'tiva',
    title: 'Trade in Value Added',
    by: 'OECD TiVA 2026 · Modelled',
    credit: tivaSource,
    note:
      activity +
      '. OECD estimates include indirect contributions. The published foreign share uses this activity’s gross exports. Signed estimates are retained. Recent years may be extrapolated.',
    lines: [0, 1, 2, 4].map((j, i) => ({
      label: labels[i],
      year,
      unit: j === 4 ? '% of gross exports' : 'million current USD',
      value: j === 4 && !(row && row[0] > 0) ? null : (row?.[j] ?? null),
      ...(j === 4 ? { denominator: row?.[0] ?? null } : {}),
    })),
  }
}
export function scope(product: string, extra: string, dict: Names) {
  const keys = [product, extra].filter(Boolean)
  const label = keys.map((k) => scopeLabel(k, dict)).join(' + ')
  return keys.some((k) => baskets[k])
    ? label +
        ' · HS22 ' +
        members(product, extra).join(', ') +
        ' · Nexus v' +
        classification +
        ' selection. Shared codes counted once'
    : 'HS22 ' + label
}
export function covers(s: Scenario, code: string, year: number) {
  if (s.year !== year || (s.mode !== 'pair' && s.peers.every((p) => p === code))) return false
  if (s.mode === 'pair')
    return (
      (s.direction !== 'reverse' && s.targets[0] === code) ||
      (s.direction !== 'forward' && s.peers[0] === code)
    )
  return s.all || s.targets.includes(code)
}
export function hypothetical(
  s: Scenario,
  g: Graph,
  reporters: string[],
  code: string,
  names: Names,
  dict: Names,
): Block {
  const row = calculate(s, g, reporters).rows.find((r) => r.code === code)
  if (!row) throw Error('Scenario does not cover reporter')
  const side = sideOf(s)
  const partners = row.partners
    .filter((k) => k !== code)
    .map((k) => names[k])
    .join(', ')
  const flow = side === 'imports' ? partners + ' → ' + names[code] : names[code] + ' → ' + partners
  const note =
    modes[s.mode] +
    ' · ' +
    flow +
    '. ' +
    scope(s.product, s.extra, dict) +
    '. This economy only. ' +
    s.months +
    ' months at uniform annual rates. ' +
    s.severity +
    '% disrupted, ' +
    s.recovery +
    '% of disruption assumed recovered. Shortfall is disruption less recovery, relative to all recorded ' +
    side +
    ' of these goods over that period. No indirect effects or forecast.'
  const line = (label: string, value: Value): Line => ({
    label,
    unit: 'current USD',
    value,
    year: s.year,
  })
  return {
    kind: 'scenario',
    title: 'Hypothetical scenario',
    by: 'CEPII BACI baseline' + (s.year === 2024 ? ' · provisional' : ''),
    credit: baciSource(s.year),
    note,
    lines: [
      line('Annual affected trade', row.annual),
      line('Affected in period', row.affected),
      line('Disrupted', row.gross),
      line('Assumed recovery', row.recovered),
      line('Direct shortfall', row.net),
      line('Period ' + side, row.reference),
      {
        label: 'Shortfall share',
        value: row.percent,
        denominator: row.reference,
        year: s.year,
        unit: '% of period ' + side,
      },
    ],
  }
}
export function number(v: Value, unit: string) {
  if (v === null) return 'Unavailable'
  const digits = unit.startsWith('index')
    ? 4
    : unit === 'people'
      ? 0
      : unit.includes('million') || unit.includes('%')
        ? 3
        : 2
  const text =
    v !== 0 && Math.abs(v) < 10 ** -digits
      ? v.toExponential(2)
      : v.toLocaleString('en-US', { maximumFractionDigits: digits })
  return text + (unit.includes('%') ? '%' : '')
}
export function exportRows(
  blocks: Block[],
  name: string,
  code: string,
  generated: string,
  url: string,
  caseKey: string,
) {
  return [
    [
      'Economy',
      'Code',
      'Generated UTC',
      'Observation year',
      'Section',
      'Measure',
      'Unit',
      'Value (blank = unavailable)',
      'Partner code',
      'Partner share %',
      'Denominator in source units',
      'Definitions',
      'Source and terms',
      'Limits',
      'Scenario parameters',
      'Reopen briefing',
    ],
    ...blocks.flatMap((b) =>
      b.lines.map((r) => [
        name,
        code,
        generated,
        r.year,
        b.title,
        r.label,
        r.unit,
        r.value,
        r.partner ?? '',
        r.share ?? null,
        r.denominator ?? null,
        b.note,
        b.credit,
        limitation,
        b.kind === 'scenario' ? caseKey : '',
        url,
      ]),
    ),
  ]
}
