import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { entries, metadata, readers } from './validation'

const file = name => JSON.parse(readFileSync('public/data/' + name + '.json', 'utf8'))
const manifest = metadata(file('manifest'))
const { annual, scores, flows, products } = readers(manifest, 2024)

test('reject broken release metadata before using it for lookups', () => {
  for (const mutate of [
    m => m.wdi.columns.splice(1, 1, 'gdpUsd'),
    m => delete m.files['flows-2022.json'],
    m => m.files['wdi-2024.json'] = 'invalid',
    m => m.baci.provisionalYears.push(2099),
    m => m.wdi.coverage[2024].pop(),
    m => m.baci.years[2024].usd = -1,
    m => m.baci.classification = 'HS17',
    m => m.baci.years[2024].absent.push('MYT'),
  ]) {
    const m = file('manifest')
    mutate(m)
    expect(() => metadata(m)).toThrow()
  }
})

test('validate crosswalk identities and prevent inherited object keys', () => {
  const refs = file('economies')
  expect(() => entries({ ...refs, constructor: refs.S19 })).toThrow()
  refs.DEU.wdi = 'USA'
  expect(() => entries(refs)).toThrow()
})

test('reject invalid WDI cells, shifted rows and lost observations', () => {
  for (const mutate of [
    r => r.pop(), r => r[3] = '0', r => r[1] = -1, r => r[4] = Infinity, r => r[0] = null,
  ]) {
    const table = file('wdi-2024')
    mutate(table.DEU)
    expect(() => annual(table)).toThrow()
  }
  expect(() => annual(file('wdi-2023'))).toThrow()
})

test('reject invalid HHI bounds or a missing direction', () => {
  for (const bad of [-0.1, 1.01, NaN, '0', null, undefined]) {
    const h = file('hhi-2024')
    h.DEU.marketHhi = bad
    expect(() => scores(h)).toThrow()
  }
})

test('reject loss of an entire concentration row or an absent trading area', () => {
  const h = file('hhi-2024')
  delete h.S19
  expect(() => scores(h)).toThrow()
  h.MYT = h.DEU
  expect(() => scores(h)).toThrow()
})

test('reconcile merchandise indicators even when all columns are populated', () => {
  for (const field of ['goodsBalanceUsd', 'goodsTradePct', 'goodsImportsPct', 'goodsExportsPct']) {
    const table = file('wdi-2024')
    table.DEU[manifest.wdi.columns.indexOf(field)]++
    expect(() => annual(table)).toThrow()
  }
})

test('reject missing trade pairs, changed sums and unsafe keys', () => {
  const matrix = file('flows-2024')
  matrix.DEU.USA++
  expect(() => flows(matrix)).toThrow()
  delete matrix.DEU.USA
  expect(() => flows(matrix)).toThrow()
  expect(() => flows({ abc: { USA: 100 } })).toThrow()
})

test('reject repeated HS chapters and mismatched trade totals', () => {
  const p = file('chapters-2024')
  p.chapters[0] = '02'
  expect(() => products(p)).toThrow()
  p.chapters[0] = '01'
  p.exports.DEU[0]++
  expect(() => products(p)).toThrow()
})

test('reconcile all packaged years, including residual areas and missing observations', () => {
  const refs = file('economies')
  entries(refs)
  const codes = source => Object.keys(refs).filter(c => refs[c][source]).sort()
  for (const year of Object.keys(manifest.wdi.coverage)) {
    const rows = readers(manifest, Number(year)).annual(file('wdi-' + year))
    expect(Object.keys(rows).sort()).toEqual(codes('wdi'))
  }
  for (const year of Object.keys(manifest.baci.years)) {
    const read = readers(manifest, Number(year))
    const books = read.flows(file('flows-' + year))
    const h = read.scores(file('hhi-' + year))
    const p = read.products(file('chapters-' + year))
    const active = codes('baci').filter(c => !manifest.baci.years[year].absent.includes(c))
    expect(Object.keys(h).sort()).toEqual(active)
    expect(active).toContain('S19')
    for (const side of ['imports', 'exports']) {
      expect(Object.keys(books[side]).sort()).toEqual(active)
      expect(Object.keys(p[side]).sort()).toEqual(active)
      for (const code of active) {
        const { total, partners } = books[side][code]
        const sum = p[side][code].reduce((s, x) => x === null ? s : s + x, 0)
        expect(sum).toBe(total)
        const index = Object.values(partners).reduce((s, x) => s + (x / total) ** 2, 0)
        expect(h[code][side === 'imports' ? 'supplierHhi' : 'marketHhi']).toBeCloseTo(index, 12)
      }
    }
  }
})
