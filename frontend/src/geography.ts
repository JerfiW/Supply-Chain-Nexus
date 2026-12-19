import {geoEqualEarth, geoGraticule, geoPath} from 'd3-geo'
import {feature} from 'topojson-client'
import type {Topology, GeometryCollection} from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'

const topology = atlas as unknown as Topology<{countries: GeometryCollection<{name:string}>}>
const path = geoPath(geoEqualEarth().fitSize([1200,600], {type:'Sphere'}))
export const grid = path(geoGraticule().step([15,15])())!
export const regions = feature(topology, topology.objects.countries).features.map(f => ({
  numeric: f.id == null ? null : String(f.id).padStart(3, "0"),
  name: f.properties.name, shape: path(f)!, center: path.centroid(f)
})).sort((a,b) => a.name.localeCompare(b.name))


export type References = Record<string, {name:string, numeric:string|null}>

export function directory(refs: References) {
  const numeric = new Map<string,string>()
  for (const [code, entry] of Object.entries(refs)) {
    if (entry.numeric === null) continue
    if (!/^\d{3}$/.test(entry.numeric) || numeric.has(entry.numeric))
      throw new Error('Invalid geography crosswalk')
    numeric.set(entry.numeric, code)
  }
  const mapped = regions.map(region => {
    // Reviewed exception for world-atlas 2.0.2. Never match null identifiers together.
    const code = region.numeric ? numeric.get(region.numeric)
      : region.name === 'Kosovo' && refs.XKX ? 'XKX' : undefined
    return {region, name:region.name, code}
  })
  const used = new Set(mapped.map(item => item.code))
  const unshaped = Object.entries(refs)
    .filter(([key]) => !used.has(key) && key !== 'S19')
    .map(([code, entry]) => ({code, name:entry.name, region:undefined}))
  return [...mapped, ...unshaped].sort((a,b) => a.name.localeCompare(b.name))
}
