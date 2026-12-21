import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { expect, test } from 'vitest'
import { members, overlap, baskets } from './commodities'
import {
  loadProducts,
  candidates,
  relationship,
  concentration,
  ratio,
  rca,
  market,
  unpack,
} from './products'
import { graph } from './economics'
import { analyse, presets } from './blocs'
const file = (name) => readFileSync('public/data/' + name)
test('the browser decoder reconstructs every directed annual matrix from all products', () => {
  const matrices = [{}, {}, {}]
  const chosen = new Set(Object.keys(index.counts))
  for (const heading of Object.keys(index.files)) {
    unpack(index, heading, gunzipSync(file('products/' + heading + '.bin')), chosen, matrices)
  }
  index.years.forEach((y, i) => expect(matrices[i]).toEqual(JSON.parse(file('flows-' + y + '.json'))))
}, 60000)
const index = JSON.parse(file('products/index.json'))
const get = async (name) => file(name)
test('selected categories use reviewed six-digit codes with explicit overlaps', () => {
  const dictionary = JSON.parse(file('hs22.json'))
  expect(Object.keys(baskets)).toHaveLength(12)
  for (const { codes } of Object.values(baskets)) {
    expect(new Set(codes).size).toBe(codes.length)
    for (const code of codes) {
      expect(code).toMatch(/^\d{6}$/)
      expect(dictionary[code]).toBeTruthy()
      expect(index.counts[code].every(Boolean)).toBe(true)
    }
  }
  expect(
    Object.keys(dictionary)
      .filter((k) => overlap(k).length > 1)
      .sort(),
  ).toEqual(['750210', '850760'])
  expect(members('batteries', 'clean')).toEqual([
    '850231',
    '850650',
    '850760',
    '850790',
    '854142',
    '854143',
  ])
})
test('actual product rows preserve direction, residuals and statistics', async () => {
  const series = await loadProducts(index, ['850760'], get)
  const m = series[2],
    b = m.flows.imports.DEU
  expect(series[0].flows.imports.DEU.total).toBe(18189113123)
  expect(series[1].flows.imports.DEU.partners.CHN).toBe(12329720512)
  expect(b.total).toBe(22894031789)
  expect(b.partners.S19).toBe(24759961)
  expect(concentration(b)).toBeCloseTo(0.34282041566278026, 12)
  expect(ratio(b, 3)).toBeCloseTo(81.03594, 4)
  expect(m.total).toBe(117241841058)
  expect(concentration(m.exporters)).toBeCloseTo(0.35231813568932097, 12)
  const r = relationship(m, 'CHN', 'DEU')
  expect(r.value).toBe(12523659470)
  expect(r.supplierRank).toBe(1)
  expect(r.gap).toBeCloseTo(100 * 12523659470 * (1 / 22894031789 - 1 / 67969070861), 10)
  expect(relationship(m, 'DEU', 'CHN').value).toBe(372998615)
  expect(m.flows.exports.DEU.total).toBe(4793654529)
  expect(candidates(m, 'DEU').some(([c]) => c === 'DEU' || c === 'S19')).toBe(false)
})
test('one file per heading, shared goods contribute only once', async () => {
  const calls = []
  const m = (
    await loadProducts(index, [...members('batteries', 'clean'), '850760'], async (f) => {
      calls.push(f)
      return get(f)
    })
  )[2]
  expect(calls.sort()).toEqual([
    'products/8502.bin',
    'products/8506.bin',
    'products/8507.bin',
    'products/8541.bin',
  ])
  expect(m.flows.imports.DEU.total).toBe(25732447100)
})
test('preserves leading zeros, missing edges, and rejects malformed payloads', async () => {
  expect((await loadProducts(index, ['010121'], get))[2].total).toBeGreaterThan(0)
  expect(() => unpack(index, '8507', new Uint8Array(8), new Set(), [])).toThrow()
  await expect(loadProducts(index, ['999999'], get)).rejects.toThrow()
  const m = market({ A: { B: 80 }, C: { A: 20 } })
  expect(relationship(m, 'B', 'A').gap).toBeNull()
  expect(concentration(undefined)).toBeNull()
  const all = graph({ A: { B: 100 }, C: { A: 300 } })
  expect(rca(m, all, 'A')).toBeCloseTo(3.2)
  expect(rca(m, all, 'B')).toBeNull()
})

test('all five fixed rosters reconcile in every BACI year and product unions count shared codes once', async () => {
  const selection = members('clean','batteries')
  const merged = await loadProducts(index,selection,get)
  const individual = await Promise.all(selection.map(k=>loadProducts(index,[k],get)))
  index.years.forEach((year,i)=>{
    const g = graph(JSON.parse(file('flows-'+year+'.json')))
    const covered = new Set(Object.keys(g.imports).filter(k=>g.exports[k] && k!=='S19'))
    expect(covered.size).toBe(225)
    for (const { codes } of Object.values(presets)) {
      const result = analyse(g,codes,covered)
      expect(result).toBeTruthy()
      const union = analyse(merged[i].flows,codes,covered)
      const parts = individual.map(series=>analyse(series[i].flows,codes,covered))
      expect(union.internal).toBe(parts.reduce((s,r)=>s+(r.internal??0),0))
      for (const side of ['imports','exports']) {
        expect(result[side].book.total+result.internal).toBe(codes.reduce((s,k)=>s+g[side][k].total,0))
        expect(union[side].book.total).toBe(parts.reduce((s,r)=>s+r[side].book.total,0))
        expect(union[side].rows.some(([k])=>codes.includes(k))).toBe(false)
      }
    }
  })
})
