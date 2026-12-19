import { useEffect, useMemo, useState } from 'react'
import { graph, type Hhi, type Manifest, type Matrix, type Wdi } from './economics'
import { directory, type References } from './geography'

// Share pending downloads and keep a bounded set of recent, validated files.
const cache = new Map<string, Promise<unknown>>()
function read<T>(file: string, hash: string | undefined, parse: (input: unknown) => T) {
  const key = file + hash
  const previous = cache.get(key)
  if (previous) return previous as Promise<T>
  const request = fetch(import.meta.env.BASE_URL + 'data/' + file, { cache: 'no-cache' })
    .then(async (response) => {
      if (!response.ok) throw Error(file)
      const bytes = await response.arrayBuffer()
      if (hash && globalThis.crypto?.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', bytes)
        const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
        if (hex !== hash) throw Error('Snapshot mismatch')
      }
      return parse(JSON.parse(new TextDecoder().decode(bytes)))
    })
    .catch((error) => {
      cache.delete(key)
      throw error
    })
  if (cache.size >= 16) cache.delete(cache.keys().next().value!)
  cache.set(key, request)
  return request
}

function useFile<T>(file: string, parse: (v: unknown) => T, attempt: number, manifest?: Manifest) {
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
