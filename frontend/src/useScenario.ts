import { useEffect, useMemo, useState } from 'react'
import { members } from './commodities'
import { checkedBytes } from './data'
import { graph, type Matrix } from './economics'
import { loadProducts, type Index } from './products'
import { evaluate, type Scenario } from './scenarios'

async function prepare(index: Index, codes: string[]) {
  const records: Record<string, Matrix[]> = {}
  const markets = await loadProducts(
    index,
    codes,
    checkedBytes,
    codes.length > 1 ? records : undefined,
  )
  return markets.map((market, i) => ({
    graph: market.flows,
    detail: Object.fromEntries(
      codes.map((code) => [code, codes.length === 1 ? market.flows : graph(records[code][i])]),
    ),
  }))
}
type Series = Awaited<ReturnType<typeof prepare>>
// Current and pinned cases may share a product. Keep at most two decoded selections.
const cache = new Map<string, Promise<Series>>()
function series(index: Index, key: string, codes: string[]) {
  const hit = cache.get(key)
  if (hit) return hit
  if (cache.size >= 2) cache.delete(cache.keys().next().value!)
  const promise = prepare(index, codes).catch((error) => {
    if (cache.get(key) === promise) cache.delete(key)
    throw error
  })
  cache.set(key, promise)
  return promise
}
export function useScenario(
  s: Scenario | null,
  index: Index,
  reporters: string[],
  attempt: number,
) {
  const key = s ? members(s.product, s.extra).join(',') : ''
  const [loaded, set] = useState<{ key: string; attempt: number; series?: Series }>()
  useEffect(() => {
    if (!key) return
    let live = true
    series(index, key, key.split(',')).then(
      (data) => {
        if (live) set({ key, attempt, series: data })
      },
      () => {
        if (live) set({ key, attempt })
      },
    )
    return () => {
      live = false
    }
  }, [index, key, attempt])
  return useMemo(() => {
    if (!s || loaded?.key !== key || attempt !== loaded.attempt) return {}
    const year = loaded.series?.[index.years.indexOf(s.year)]
    if (!year) return { error: true }
    try {
      return { result: evaluate(s, year.graph, year.detail, reporters) }
    } catch {
      return { error: true }
    }
  }, [s, index, reporters, key, loaded, attempt])
}
