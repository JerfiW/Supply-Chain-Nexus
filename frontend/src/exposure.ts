import release from './snapshot.json'

export const sectors: Record<string, string> = {
  C20: 'Chemicals',
  C21: 'Pharmaceuticals',
  C24: 'Basic metals',
  C26: 'Computers, electronics and optics',
  C27: 'Electrical equipment',
  C29: 'Motor vehicles and trailers',
}
export type Lens = { tab: 'history' | 'links' | 'exposure'; exporter: string; source: string; origin: string
  industryOnly: boolean; limit: number
}
export type Report = { series: Record<string, number[][]>; origins: Record<string, Record<string, number>> }
export type Matrix = Record<string, Record<string, Record<string, number>>>
export type Metadata = {
  files: Record<string, string>
  retrieved: string
  areas: string[]
  industries: string[]
  year: number
  edition: number
  unit: string
  measure: string
}

// Separate collection schedules. Only use the pair reconciled for this analysis.
export function compatible(index: Metadata, files: Record<string,string> = release.files) {
  return index.year === 2024 && index.edition === 2026 && index.measure === 'EXGRVA' &&
    index.unit === 'million current USD' &&
    files['tiva/index.json'] === 'e0b3ad3948559a54ac67d8df894c79b1b604b36a57cfc79ec217330fe54cf7bd' &&
    files['industry/index.json'] === '50de4d5e3d70780c747d5a907afa635b6e70b395e1aa808ed1909b9c6116a028'
}

export function readLens(params: URLSearchParams): Lens {
  const tab = params.get('lens')
  return {
    tab: tab === 'links' || tab === 'exposure' ? tab : 'history',
    exporter: params.get('exportIndustry') ?? 'C29',
    source: params.get('originIndustry') ?? 'C26',
    origin: params.get('origin') ?? '',
    industryOnly: params.get('rankBy') === 'industry',
    limit: ['10','82'].includes(params.get('origins') ?? '') ? Number(params.get('origins')) : 5,
  }
}
export type Amount = number | null
export type Contribution = { area: string; activity: string; value: Amount; share: Amount }
const numberOrNull = (x?: number): Amount => Number.isFinite(x) ? x! : null

export function exposure(index: Metadata, report: Report, detail: Matrix, code: string, lens: Lens) {
  const { exporter, source, origin } = lens
  if (!compatible(index) || !index.areas.includes(code) || !index.areas.includes(origin) ||
      code === origin || ![source, exporter].every(k => Object.hasOwn(sectors,k) && index.industries.includes(k))) return null
  const annual = report.series[exporter]?.[2024 - 1995]
  const gross = numberOrNull(annual?.[0])
  const foreign = numberOrNull(annual?.[2])
  const valid = gross !== null && gross > 0
  const published = valid && foreign !== null ? numberOrNull(annual?.[4]) : null
  function contribution(area: string, activity: string): Contribution {
    const value = numberOrNull(activity === '_T' ? report.origins[exporter]?.[area]
      : detail[exporter]?.[area]?.[activity])
    return { area, activity, value, share: valid && value !== null ? 100 * value / gross : null }
  }
  const countries = [...new Set(index.areas)].filter(k => k !== code)
  const rank = (a: Contribution, b: Contribution) =>
    (b.value ?? -Infinity) - (a.value ?? -Infinity) ||
    a.area.localeCompare(b.area) || a.activity.localeCompare(b.activity)
  const across = (industry: string) => countries.map(k => contribution(k, industry)).sort(rank)
  const parts = Object.keys(sectors).map(k => contribution(origin,k)).sort(rank)
  return { gross, foreign, published, all: across('_T'), specific: across(source), parts,
    selected: contribution(origin, '_T'), cell: contribution(origin, source) }
}

export type Summary = NonNullable<ReturnType<typeof exposure>>
export const unusual = (v: Amount, pct: Amount) =>
  (v !== null && v < 0) || (pct !== null && (pct < 0 || pct > 100))

export function exportRows(summary: Summary, code: string, lens: Lens, names: Record<string,string>,
                           displayed: Contribution[]) {
  const { gross, foreign, published } = summary
  const source = 'OECD (2026), TiVA 2026, OECD Data Explorer, SDMX 1.2, ' +
    'https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html. ' +
    'MAINLV, MAINSH and all-activity EXGRVA accessed 2026-12-20. Detailed EXGRVA accessed 2026-12-21. ' +
    'Nexus selection. Retain and pass on OECD acknowledgement in all sublicences.'
  const note = 'Value created abroad embodied in world exports, including indirect contributions. ' +
    '82 foreign origins, six detailed industries. Totals overlap detail. Do not sum rows. ' +
    'No direct purchase or loss inferred. Signed estimates retained. Blank = unavailable.'
  const row = (indicator: string, r: Contribution) => [
    2024, code, names[code], lens.exporter, sectors[lens.exporter], r.area, names[r.area] ?? 'All foreign origins',
    r.activity, sectors[r.activity] ?? 'All activities', indicator, r.value, gross, r.share,
    indicator === 'EXGRVA' ? 'Nexus: 100 x EXGRVA / EXGR' : 'OECD MAINSH EXGR_FVA (PT_EXGR)',
    source, note,
  ]
  // The selected origin or industry can appear in both panels. Export each cell only once.
  const distinct = new Map<string,Contribution>()
  for (const item of [summary.selected, ...summary.parts, ...displayed])
    distinct.set(item.area + '/' + item.activity, item)
  return [
    ['Year','Exporter','Economy','Export ISIC','Export industry','Origin','Origin economy','Origin ISIC',
     'Origin industry','Indicator','Value (million current USD)','EXGR world (million current USD)',
     'Share of gross exports (%)','Share definition','Source','Interpretation'],
    row('EXGR_FVA', {area:'', activity:'_T', value:foreign, share:published}),
    ...Array.from(distinct.values(), r => row('EXGRVA',r)),
  ]
}
