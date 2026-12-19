import {geoEqualEarth, geoGraticule, geoPath} from 'd3-geo'
import {feature} from 'topojson-client'
import type {Topology, GeometryCollection} from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'

const topology = atlas as unknown as Topology<{countries: GeometryCollection<{name:string}>}>
const path = geoPath(geoEqualEarth().fitSize([1200,600], {type:'Sphere'}))
export const grid = path(geoGraticule().step([15,15])())!
export const regions = feature(topology, topology.objects.countries).features.map(f => ({
  name: f.properties.name, shape: path(f)!, center: path.centroid(f)
})).sort((a,b) => a.name.localeCompare(b.name))
