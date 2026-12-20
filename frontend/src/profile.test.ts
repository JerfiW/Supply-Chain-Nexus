import { expect, test } from 'vitest'
import { graph, share } from './economics'
import {
  bilateralStats,
  chapterBook,
  csv,
  exposure,
  observation,
  overviewRows,
  partnerExposure,
  productHhi,
} from './profile'
import { chapters } from './chapters'
import products from '../public/data/chapters-2024.json'
import flows from '../public/data/flows-2024.json'
import hhi from '../public/data/hhi-2024.json'

const data = { graph: graph(flows), columns: [], hhi }
test('German concentration from recorded imports and exports reconciles with the research rows', () => {
  const incoming = exposure(data, 'DEU', 'imports')
  expect(incoming.total).toBe(1345366379845)
  expect(incoming.leader).toBe('CHN')
  expect(incoming.ratios.map((v) => v?.toFixed(4))).toEqual(['11.1107', '25.8815', '37.8386', '60.7122'])
  expect(incoming.effective).toBeCloseTo(21.4688, 4)
  const outgoing = exposure(data, 'DEU', 'exports')
  expect(outgoing.leader).toBe('USA')
  expect(outgoing.total).toBe(1553266741115)
  expect(outgoing.ratios.map((v) => v?.toFixed(4))).toEqual(['10.3250', '24.1230', '35.7864', '58.9326'])
  expect(outgoing.effective).toBeCloseTo(23.008, 3)
  expect(exposure(data, 'XKX', 'imports').ratios).toEqual([null, null, null, null])
})
test('synthetic residual and absent reverse flow stay distinct', () => {
  const p = { graph: graph({ A: { B: 3, C: 1 }, S19: { B: 5 } }), columns: [] }
  expect(exposure(p, 'B', 'imports').ratios).toEqual([62.5, 100, 100, 100])
  expect(bilateralStats(p, 'B', 'A', 'imports')).toEqual({
    balance: null,
    reverse: 'exports',
    reverseShare: 75,
    reverseTotal: 4,
  })
  expect(bilateralStats(data, 'DEU', 'CHN', 'exports').balance).toBe(-59300480241)
})
test('reverse exposure ranks by each partner’s total, independent of reporter ranking', () => {
  const first = partnerExposure(data, 'DEU', 'exports')[0]
  expect(first.key).toBe('AUT')
  expect(first.reverseTotal).toBe(208697739913)
  expect(first.reverseShare).toBeCloseTo(35.27362, 5)
  expect(partnerExposure(data, 'DEU', 'imports')[0].reverseTotal).toBe(9254017281)
})
test('all chapters labelled, product concentration and trade shares include unspecified goods', () => {
  expect(Object.keys(chapters).sort()).toEqual(products.chapters)
  expect(chapterBook(products, 'CHI', 'imports')).toBeUndefined()
  const im = chapterBook(products, 'DEU', 'imports')
  expect(im?.partners['85']).toBe(200350623756)
  expect(share(im, '85')).toBeCloseTo(14.8919, 4)
  expect(1 / productHhi(im)!).toBeCloseTo(15.4918, 4)
  const ex = chapterBook(products, 'DEU', 'exports')
  expect(ex?.partners['87']).toBe(276830465255)
  expect(ex?.total).toBe(data.graph.exports.DEU.total)
  expect(
    chapterBook(
      { chapters: ['01', '02', '99'], imports: { A: [4, null, 6] }, exports: {} },
      'A',
      'imports',
    ),
  ).toEqual({ partners: { '01': 4, '99': 6 }, total: 10 })
})
test('analytical CSV keeps reported zero, blank, units and unrounded observations separate', () => {
  const p = { columns: ['growthPct', 'tradePct'], wdi: { A: [0, 42.123456789] } }
  expect(observation(p, 'B', 'growthPct')).toBeNull()
  const rows = overviewRows(p, 2025, ['A', 'B'], { A: 'a', B: 'b' })
  expect(rows).toHaveLength(27)
  expect(csv(rows)).toContain('"annual %",0,')
  expect(csv(rows)).toContain('"annual %",,')
  expect(csv(rows)).toContain('42.123456789')
  expect(csv(rows)).not.toContain('BACI')
  expect(csv([['=X', 'a,b', 'a"b', -5, null]])).toEqual('"' + "'=X" + '","a,b","a""b",-5,')
})
