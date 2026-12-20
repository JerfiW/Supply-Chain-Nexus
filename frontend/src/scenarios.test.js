import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  account,
  calculate,
  columns,
  decode,
  encode,
  evaluate,
  example,
  reportRows,
  valid,
} from './scenarios'
import { graph } from './economics'
import { members } from './commodities'
import { loadProducts } from './products'
const file = (name) => readFileSync('public/data/' + name)
const index = JSON.parse(file('products/index.json'))
const reporters = index.areas.filter((k) => k !== 'S19' && k !== 'MYT')
async function baseline(s) {
  const detail = {}
  const codes = members(s.product, s.extra)
  const flow = await loadProducts(index, codes, async (f) => file(f), detail)
  const i = index.years.indexOf(s.year)
  return evaluate(
    s,
    flow[i].flows,
    Object.fromEntries(codes.map((k) => [k, graph(detail[k][i])])),
    reporters,
  )
}
test('specification §15 example and uniform three-month period', () => {
  expect(account(40, 100, example)).toMatchObject({
    affected: 40,
    gross: 20,
    recovered: 6,
    net: 14,
    percent: 14,
    remaining: 86,
  })
  const quarter = account(40, 100, { ...example, months: 3 })
  expect(quarter).toMatchObject({
    affected: 10,
    reference: 25,
    gross: 5,
    recovered: 1.5,
    net: 3.5,
    percent: 14,
  })
})
test('bounds and monotonic sensitivity including both endpoints', () => {
  for (let months = 1; months <= 12; months++) {
    for (const severity of [0, 1, 25, 99, 100]) {
      let previous = Infinity
      for (const recovery of [0, 1, 30, 90, 100]) {
        const r = account(40, 100, { ...example, months, severity, recovery })
        expect(r.net).toBeLessThanOrEqual(previous)
        expect(r.net).toBeGreaterThanOrEqual(0)
        expect(r.net + r.recovered).toBeCloseTo(r.gross, 10)
        expect(r.gross).toBeLessThanOrEqual(r.affected)
        expect(r.percent).toBeCloseTo(((40 * severity) / 100) * (1 - recovery / 100), 10)
        previous = r.net
      }
    }
  }
  expect(account(100, 100, { ...example, severity: 100, recovery: 0 }).percent).toBe(100)
})
test('missing links, known zeros, missing reference, invalid arithmetic', () => {
  expect(account(null, 100, example).net).toBeNull()
  expect(account(0, 100, example).percent).toBe(0)
  expect(account(0, 0, example).percent).toBeNull()
  expect(account(10, null, example).percent).toBeNull()
  for (const patch of [
    { severity: -1 },
    { recovery: 101 },
    { months: 0 },
    { months: 13 },
    { months: 1.5 },
    { severity: NaN },
  ])
    expect(() => account(40, 100, { ...example, ...patch })).toThrow()
  expect(() => account(101, 100, example)).toThrow()
})
const fixture = graph({ A: { B: 40, C: 5 }, B: { A: 12, C: 10 }, C: { B: 50 }, S19: { B: 10 } })
const areas = ['A', 'B', 'C', 'D']
const one = { ...example, targets: ['B'], peers: ['A'] }
test('deduplicates partners and reporters, includes residuals, and weights groups by total', () => {
  const res = calculate(
    { ...one, targets: ['B', 'C', 'B'], peers: ['A', 'A', 'C'] },
    fixture,
    areas,
  )
  expect(res.annual).toBe(95)
  expect(res.total).toBe(115)
  expect(res.percent).toBeCloseTo((95 * 35) / 115)
  expect(res.rows).toHaveLength(2)
  expect(calculate({ ...one, peers: ['S19'] }, fixture, areas).annual).toBe(10)
  const multiple = calculate({ ...one, mode: 'demand', peers: ['A', 'C'] }, fixture, areas)
  expect(multiple.annual).toBe(22)
  expect(multiple.total).toBe(22)
  const global = calculate({ ...one, all: true }, fixture, areas)
  expect(global.annual).toBe(45)
  expect(global.total).toBe(127)
  expect(global.world[0]).toMatchObject({ total: 12, net: null })
  expect(global.world[3]).toMatchObject({ total: null, net: null })
})
test('bilateral counts each distinct seller to buyer once with buyer reference totals', () => {
  const s = { ...one, mode: 'pair' }
  expect(calculate(s, fixture, areas)).toMatchObject({ annual: 52, total: 112 })
  expect(calculate({ ...s, direction: 'forward' }, fixture, areas)).toMatchObject({
    annual: 40,
    total: 100,
  })
  expect(calculate({ ...s, direction: 'reverse' }, fixture, areas)).toMatchObject({
    annual: 12,
    total: 12,
  })
})
test('versioned scenarios reject unknown keys, unsupported years and malformed rates', () => {
  expect(decode(encode(example))).toEqual(example)
  expect(decode(encode(example) + '~bad')).toBeNull()
  expect(decode(encode({ ...example, recovery: -10 }))).toBeNull()
  for (const patch of [
    { year: 2021 },
    { targets: ['XXX'] },
    { targets: ['MYT'] },
    { peers: ['DEU'] },
    { mode: 'pair', peers: ['S19'] },
    { targets: [] },
    { product: '999999' },
    { product: '000000' },
    { extra: 'invalid' },
  ])
    expect(valid({ ...example, ...patch }, reporters, index)).toBe(false)
  expect(valid(example, reporters, index)).toBe(true)
  expect(valid(example, reporters, { ...index, counts: { 850760: [1, 1, 0] } })).toBe(false)
})
test('BACI cases checked by the independent raw archive audit, including CSV units', async () => {
  const a = await baseline(example)
  expect(a).toMatchObject({
    annual: 12523659470,
    total: 22894031789,
    gross: 6261829735,
    recovered: 1878548920.5,
    net: 4383280814.5,
  })
  expect(a.percent).toBeCloseTo(19.145954084881, 10)
  const demand = {
    ...example,
    mode: 'demand',
    peers: ['GBR'],
    product: '870380',
    year: 2023,
    months: 6,
    severity: 40,
    recovery: 25,
  }
  const b = await baseline(demand)
  expect(b).toMatchObject({ annual: 5278558904, total: 41563657760, reference: 20781828880 })
  expect(b.net).toBeCloseTo(791783835.6, 5)
  expect(b.percent).toBeCloseTo(3.809981499569, 10)
  const rows = reportRows(demand, b, 'B')
  expect(rows.every((r) => r.length === columns.length)).toBe(true)
  expect(rows[0]).toContain('exports')
  expect(rows[0]).toContain(2023)
  expect(rows[0]).toContain(6)
})
test('overlapping groups reconcile to exact six-product totals', async () => {
  const s = { ...example, product: 'batteries', extra: 'clean' }
  const result = await baseline(s)
  expect(result.breakdown).toHaveLength(6)
  expect(result.breakdown.filter((r) => r.code === '850760')).toHaveLength(1)
  expect(result.total).toBe(25732447100)
  expect(result.breakdown.reduce((sum, r) => sum + r.net, 0)).toBeCloseTo(result.net, 5)
})
