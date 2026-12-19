import {
  geoEquirectangular,
  geoStream,
  geoArea,
  geoCentroid,
  geoInterpolate,
  geoEqualEarth,
  geoGraticule,
  geoPath,
} from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'

const topology = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
const projection = geoEqualEarth().fitSize([1200, 600], { type: 'Sphere' })
const path = geoPath(projection)
export const mesh = geoGraticule().step([15, 15])()
function anchor(geometry: GeoJSON.Geometry) {
  if (geometry.type !== 'MultiPolygon') return geoCentroid(geometry)
  // Islands and overseas territories can displace a whole-country centroid.
  const parts = geometry.coordinates.map((coordinates) => ({ type: 'Polygon' as const, coordinates }))
  return geoCentroid(parts.sort((a, b) => geoArea(b) - geoArea(a))[0])
}
// MapLibre expects separate rings on either side of the date line. The only
// crossing land polygons in this atlas apart from the polar cap have no holes.
const clip = geoEquirectangular()
  .scale(180 / Math.PI)
  .translate([0, 0])
  .precision(0)
  .reflectY(true)
function splitAtDateLine(geometry: GeoJSON.MultiPolygon | GeoJSON.LineString) {
  const parts: number[][][] = []
  geoStream(
    geometry,
    clip.stream({
      polygonStart() {},
      polygonEnd() {},
      lineEnd() {},
      lineStart() {
        parts.push([])
      },
      point(x, y) {
        parts.at(-1)!.push([x, y])
      },
    }),
  )
  return parts
}
function globeGeometry(g: GeoJSON.Geometry): GeoJSON.Geometry {
  if (g.type !== 'MultiPolygon') return g
  return {
    type: 'MultiPolygon',
    coordinates: g.coordinates.flatMap((polygon) => {
      const ring = polygon[0]
      if (
        polygon.length !== 1 ||
        !ring.some(([x, y], i) => i > 0 && y > -80 && Math.abs(x - ring[i - 1][0]) > 180)
      )
        return [polygon]
      return splitAtDateLine({ type: 'MultiPolygon', coordinates: [polygon] }).map((r) => [[...r, r[0]]])
    }),
  }
}
export const grid = path(mesh)!
export const regions = feature(topology, topology.objects.countries)
  .features.map((f) => {
    const point = anchor(f.geometry)
    return {
      point,
      geometry: globeGeometry(f.geometry),
      numeric: f.id == null ? null : String(f.id).padStart(3, '0'),
      name: f.properties.name,
      shape: path(f)!,
      center: projection(point)!,
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

export type References = Record<
  string,
  { name: string; numeric: string | null; baci?: number; wdi?: string }
>

export function directory(refs: References) {
  const numeric = new Map<string, string>()
  for (const [code, entry] of Object.entries(refs)) {
    if (entry.numeric === null) continue
    if (!/^\d{3}$/.test(entry.numeric) || numeric.has(entry.numeric))
      throw new Error('Invalid geography crosswalk')
    numeric.set(entry.numeric, code)
  }
  const mapped = regions.map((region) => {
    // Reviewed exception for world-atlas 2.0.2. Never match null identifiers together.
    const code = region.numeric
      ? numeric.get(region.numeric)
      : region.name === 'Kosovo' && refs.XKX
        ? 'XKX'
        : undefined
    return { region, name: region.name, code, ref: code ? refs[code] : undefined }
  })
  const used = new Set(mapped.map((item) => item.code))
  const unshaped = Object.entries(refs)
    .filter(([key]) => !used.has(key) && key !== 'S19')
    .map(([code, entry]) => ({ code, name: entry.name, ref: entry, region: undefined }))
  return [...mapped, ...unshaped].sort((a, b) => a.name.localeCompare(b.name))
}

export type Entry = ReturnType<typeof directory>[number]
export type Region = (typeof regions)[number]
export function connection(start: Region, end: Region, share: number) {
  const interpolate = geoInterpolate(start.point, end.point)
  const geometry: GeoJSON.LineString = {
    type: 'LineString',
    coordinates: Array.from({ length: 65 }, (_, i) => interpolate(i / 64)),
  }
  const line: GeoJSON.MultiLineString = {
    type: 'MultiLineString',
    coordinates: splitAtDateLine(geometry),
  }
  return { geometry: line, shape: path(geometry)!, width: 1 + Math.sqrt(share) * 0.65, start, end }
}
export type Arc = ReturnType<typeof connection>
