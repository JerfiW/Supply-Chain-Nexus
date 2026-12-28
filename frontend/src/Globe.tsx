import { useEffect, useRef, useState } from 'react'
import { Map as GLMap, NavigationControl, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { mesh, regions } from './geography'
import type { Layer } from './World'

setWorkerUrl(workerUrl)

export default function Globe(props: Layer & { fail: () => void }) {
  const holder = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  latest.current = props
  const [map, setMap] = useState<GLMap>()
  useEffect(() => {
    let instance: GLMap
    let active = true
    function fallback() {
      if (active) latest.current.fail()
    }
    try {
      instance = new GLMap({
        container: holder.current!,
        attributionControl: false,
        zoom: Math.log2(Math.min(holder.current!.clientHeight, holder.current!.clientWidth) / 175),
        minZoom: -1,
        maxZoom: 7,
        center: [10, 25],
        style: {
          version: 8,
          projection: { type: 'globe' },
          sources: {
            grid: { type: 'geojson', data: mesh },
            areas: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
            links: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
          },
          layers: [
            { id: 'ocean', type: 'background', paint: { 'background-color': '#0e2638' } },
            {
              id: 'grid',
              type: 'line',
              source: 'grid',
              paint: { 'line-color': '#2b4253', 'line-width': 0.75 },
            },
            { id: 'land', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'color'] } },
            {
              id: 'border',
              type: 'line',
              source: 'areas',
              paint: {
                'line-color': ['case', ['get', 'selected'], '#ffffff', '#0c2233'],
                'line-width': ['case', ['get', 'selected'], 2, 0.7],
              },
            },
            {
              id: 'links',
              type: 'line',
              source: 'links',
              paint: { 'line-width': ['get', 'width'], 'line-color': '#ffd283' },
            },
          ],
        },
      })
    } catch {
      fallback()
      return
    }
    instance.on('error', fallback)
    instance.on('load', () => {
      if (active) setMap(instance)
    })
    instance.addControl(new NavigationControl({ showCompass: false }), 'bottom-right')
    instance.on('click', 'land', (e) => {
      const name = e.features?.[0]?.properties.name
      if (name) latest.current.choose(name)
    })
    instance.on('mousemove', 'land', (e) => {
      instance.getCanvas().style.cursor = 'pointer'
      latest.current.hover(
        e.features?.[0]?.properties.name ?? '',
        e.originalEvent.clientX,
        e.originalEvent.clientY,
      )
    })
    instance.on('mouseleave', 'land', () => {
      instance.getCanvas().style.cursor = ''
      latest.current.hover('')
    })
    const resize = new ResizeObserver(() => instance.resize())
    resize.observe(holder.current!)
    return () => {
      active = false
      resize.disconnect()
      instance.remove()
    }
  }, [])
  const { colors, selected, arcs } = props
  useEffect(() => {
    if (!map) return
    const areas = map.getSource('areas') as GeoJSONSource
    void areas.setData({
      type: 'FeatureCollection',
      features: regions.map((r) => ({
        type: 'Feature',
        geometry: r.geometry,
        properties: { color: colors[r.name], name: r.name, selected: r === selected?.region },
      })),
    })
  }, [map, colors, selected])
  useEffect(() => {
    if (!map) return
    const links = map.getSource('links') as GeoJSONSource
    void links.setData({
      type: 'FeatureCollection',
      features: arcs.map((a) => ({
        type: 'Feature',
        geometry: a.geometry,
        properties: { width: a.width },
      })),
    })
  }, [map, arcs])
  useEffect(() => {
    if (map && selected?.region) map.jumpTo({ center: selected.region.point })
  }, [map, selected])
  return <div ref={holder} className="globe" aria-label="Interactive globe" data-ready={!!map} />
}
