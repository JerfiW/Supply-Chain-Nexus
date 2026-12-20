// Nexus research baskets v1.0.0. Membership is explicit and pinned to the BACI HS22 codebook.
export const classification = '1.0.0'
function basket(title: string, codes: string, scope: string) {
  return { title, codes: codes.split(' '), scope }
}
export const baskets: Record<string, ReturnType<typeof basket>> = {
  energy: basket(
    'Energy & fuels',
    '270112 270900 271111 271121',
    'Raw fuels and conditioned gas. Bituminous coal, crude oils, LNG and gaseous natural gas. Excludes refined fuels and other coal. Gas codes do not identify the transport route.',
  ),
  minerals: basket(
    'Minerals & metals',
    '260300 260400 260500 283691 282520 284690 750210 810520',
    'Copper, nickel and cobalt ores, selected processed nickel, cobalt, lithium and rare-earth compounds. Excludes finished cells. HS 284690 groups multiple elements and excludes cerium compounds. No purity or criticality threshold.',
  ),
  chips: basket(
    'Chips & fabrication equipment',
    '854231 854232 854233 854239 848610 848620',
    'Integrated circuit components plus wafer and device manufacturing machines. Excludes circuit parts and finished computers. No chip generation, process node or end use can be inferred.',
  ),
  food: basket(
    'Food & farm staples',
    '100199 100590 100630 120190',
    'Raw non-seed maize, non-durum wheat and meslin, soybeans and milled rice. Excludes seed classes where distinguished and other rice forms. Food and feed uses can overlap.',
  ),
  fertilisers: basket(
    'Fertilisers',
    '310210 310420 310530 310520',
    'Processed urea, potassium chloride, diammonium phosphate and NPK mixtures. Excludes organic inputs and other blends. Dollar shares do not measure nutrient content.',
  ),
  health: basket(
    'Medicines & medical supplies',
    '294110 300241 300490 901831',
    'Penicillin inputs, human vaccines, residual packaged medicaments and syringes. Excludes most pharmaceutical ingredients and other medical devices. HS 300490 cannot identify a particular drug.',
  ),
  batteries: basket(
    'Batteries & parts',
    '850650 850760 850790',
    'Primary lithium cells, lithium-ion accumulators and residual accumulator parts. Parts span chemistries. Excludes other finished chemistries. HS 850760 does not separate cells from packs or indicate vehicle use.',
  ),
  clean: basket(
    'Clean energy equipment',
    '854142 854143 850231 850760',
    'Photovoltaic cells and modules, wind generating sets and lithium-ion storage. Excludes inverters and most wind parts. Batteries also serve other uses and overlap the batteries basket.',
  ),
  industry: basket(
    'Industrial inputs',
    '720712 760110 750210 290121 280700',
    'Selected semi-finished steel, unwrought unalloyed aluminium and nickel, ethylene and sulphuric acid or oleum. Excludes finished articles. Nickel overlaps minerals. No industrial end use is guaranteed.',
  ),
  vehicles: basket(
    'Automotive products',
    '870380 870323 870840 870850',
    'Electric-only and one spark-ignition passenger vehicle class, gearboxes and drive axles. Excludes hybrids, trucks and batteries. Parts can serve multiple vehicle types.',
  ),
  digital: basket(
    'Digital & telecom equipment',
    '851713 851762 847130 847150',
    'Smartphones, selected network equipment, portable computers and processing units. Excludes base stations and individual chips. Processing units do not isolate servers or AI hardware.',
  ),
  air: basket(
    'Aerospace products',
    '880230 880240 880730 841112',
    'Selected larger aircraft, residual aircraft parts and turbojets above 25 kN. Excludes smaller aircraft and complete drones. Parts can include drone components. Civil and military use cannot be separated.',
  ),
}
export function members(scope: string, extra = '') {
  return [...new Set([scope, extra].filter(Boolean).flatMap((k) => baskets[k]?.codes ?? [k]))].sort()
}
export function overlap(code: string) {
  return Object.values(baskets)
    .filter((b) => b.codes.includes(code))
    .map((b) => b.title)
}
export const scopeLabel = (code: string, dict: Record<string, string>) =>
  baskets[code]?.title ?? code + ' · ' + (dict[code] ?? 'Outside this HS22 dictionary')
