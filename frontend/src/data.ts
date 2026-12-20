import type { Annual, Chapters } from './profile'
import { useEffect, useMemo, useState } from 'react'
import { graph, type Hhi, type Manifest, type Matrix, type Wdi } from './economics'
import { directory, type References } from './geography'

// Share pending downloads and keep a bounded set of recent, validated files.
const cache = new Map<string, Promise<unknown>>()
// Promote these independent releases only after their candidate audits.
export const release = {
  files: {
    'products/index.json': '5a6e2fc054bbc79dbe912081005f6304cfdce484a6e91032bf8051de42ef212d',
    'tiva/index.json': 'e0b3ad3948559a54ac67d8df894c79b1b604b36a57cfc79ec217330fe54cf7bd',
  },
}
export function checkedBytes(file: string, hash?: string) {
  return fetch(import.meta.env.BASE_URL + 'data/' + file, { cache: 'no-cache' }).then(
    async (response) => {
      if (!response.ok) throw Error(file)
      const bytes = await response.arrayBuffer()
      if (hash && globalThis.crypto?.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', bytes)
        const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
        if (hex !== hash) throw Error('Snapshot mismatch')
      }
      return bytes
    },
  )
}
function read<T>(file: string, hash: string | undefined, parse: (input: unknown) => T) {
  const key = file + hash
  const previous = cache.get(key)
  if (previous) return previous as Promise<T>
  const request = checkedBytes(file, hash)
    .then((bytes) => parse(JSON.parse(new TextDecoder().decode(bytes))))
    .catch((error) => {
      cache.delete(key)
      throw error
    })
  if (cache.size >= 16) cache.delete(cache.keys().next().value!)
  cache.set(key, request)
  return request
}

export function useFile<T>(
  file: string,
  parse: (v: unknown) => T,
  attempt: number,
  manifest?: Pick<Manifest, 'files'>,
) {
  const hash = manifest?.files[file]
  const key = file + hash + attempt
  const [result, set] = useState<{ key: string; data?: T; error?: boolean }>({ key: '' })
  useEffect(() => {
    if (!file) return
    let current = true
    if (manifest && !hash) {
      set({ key, error: true })
      return
    }
    read(file, hash, parse)
      .then((data) => {
        if (current) set({ key, data })
      })
      .catch(() => {
        if (current) set({ key, error: true })
      })
    return () => {
      current = false
    }
  }, [key, file, parse, hash, manifest])
  return {
    data: result.key === key ? result.data : undefined,
    error: result.key === key && !!result.error,
    loading: !!file && result.key !== key,
  }
}

function metadata(raw: unknown) {
  const m = raw as Manifest
  if (
    m.schema !== 1 ||
    !m.files['economies.json'] ||
    !m.wdi.columns.includes('tradePct') ||
    !m.wdi.coverage[2024] ||
    !m.baci.years[2024] ||
    !m.baci.provisionalYears
  )
    throw Error('Metadata')
  return m
}
const entries = (v: unknown) => directory(v as References)
const annual = (v: unknown) => v as Wdi
const scores = (v: unknown) => v as Hhi
const flows = (v: unknown) => graph(v as Matrix)
export function useSnapshot(attempt: number) {
  const manifest = useFile('manifest.json', metadata, attempt)
  const refs = useFile(manifest.data ? 'economies.json' : '', entries, attempt, manifest.data)
  return { manifest, refs }
}
export function usePeriod(
  m: Manifest | undefined,
  year: number,
  attempt: number,
  loadWdi: boolean,
  loadHhi: boolean,
  loadFlows: boolean,
) {
  const w = useFile(loadWdi && m?.wdi.coverage[year] ? 'wdi-' + year + '.json' : '', annual, attempt, m)
  const h = useFile(loadHhi && m?.baci.years[year] ? 'hhi-' + year + '.json' : '', scores, attempt, m)
  const f = useFile(loadFlows && m?.baci.years[year] ? 'flows-' + year + '.json' : '', flows, attempt, m)
  const data = useMemo(
    () => ({ wdi: w.data, hhi: h.data, graph: f.data, columns: m?.wdi.columns ?? [] }),
    [w.data, h.data, f.data, m],
  )
  return {
    data,
    loading: w.loading || h.loading || f.loading,
    errors: [
      w.error ? 'World Bank ' + year : '',
      h.error ? 'Concentration ' + year : '',
      f.error ? 'Trade flows ' + year : '',
    ].filter(Boolean),
  }
}

const products = (raw: unknown) => raw as Chapters
type Layer = 'wdi' | 'hhi' | 'partners' | 'products'
// A change of window, layer or retry invalidates the entire displayed series.
export function useSeries(m: Manifest, start: number, end: number, layer: Layer, attempt: number) {
  const key = [start, end, layer, attempt].join('/')
  const [result, set] = useState<{ key: string; data?: Annual[]; error?: boolean }>({ key: '' })
  useEffect(() => {
    let live = true
    const rows: Annual[] = []
    let next = start
    async function worker() {
      while (live && next <= end) {
        const year = next++
        function fetchYear<T>(name: string, parse: (input: unknown) => T) {
          const file = name + '-' + year + '.json'
          if (!m.files[file]) throw Error(file)
          return read(file, m.files[file], parse)
        }
        const row: Annual = { year, columns: m.wdi.columns }
        if (layer === 'wdi') row.wdi = await fetchYear('wdi', annual)
        else if (layer === 'hhi') row.hhi = await fetchYear('hhi', scores)
        else if (layer === 'partners') row.graph = await fetchYear('flows', flows)
        else row.products = await fetchYear('chapters', products)
        rows[year - start] = row
      }
    }
    Promise.all(Array.from({ length: 4 }, worker))
      .then(() => {
        if (live) set({ key, data: rows })
      })
      .catch(() => {
        if (live) set({ key, error: true })
        live = false
      })
    return () => {
      live = false
    }
  }, [m, key, start, end, layer])
  return key === result.key ? result : { key }
}
