import { expect, test } from 'vitest'
import {
  analyse,
  blocRows,
  common,
  custom,
  defaults,
  presets,
  readChoice,
  roster,
  writeChoice,
} from './blocs'
import { graph, share } from './economics'
import { members } from './commodities'

// Synthetic flows in USD. Each external partner must be pooled before squaring.
const g = graph({
  AAA: { BBB: 50, CCC: 10, DDD: 20 },
  BBB: { AAA: 70, CCC: 70 },
  CCC: { AAA: 15, BBB: 25 },
  DDD: { AAA: 40 },
  S19: { BBB: 20 },
})
const available = new Set(['AAA', 'BBB', 'CCC', 'DDD', 'EEE'])
const result = analyse(g, ['AAA', 'BBB', 'AAA'], available)!

test('internal counted once in both directions and external partners pooled', () => {
  expect(result.internal).toBe(120)
  expect(result.links).toEqual([
    { seller: 'BBB', buyer: 'AAA', usd: 70 },
    { seller: 'AAA', buyer: 'BBB', usd: 50 },
  ])
  expect(result.imports.book).toEqual({ total: 100, partners: { CCC: 40, DDD: 40, S19: 20 } })
  expect(result.exports.book).toEqual({ total: 100, partners: { CCC: 80, DDD: 20 } })
  expect(share(result.exports.book, 'AAA')).toBeNull()
  expect(share(result.imports.book, 'S19')).toBe(20)
  expect(result.imports.hhi).toBeCloseTo(0.36)
  expect(result.exports.hhi).toBeCloseTo(0.68)
  expect(result.exports.first).toBe(80)
  expect(result.imports.top3).toBe(100)
})
test('one member, missing product observations and absent annual coverage differ', () => {
  const one = analyse(g, ['AAA'], available)!
  expect(one.internal).toBeNull()
  expect(one.imports.book).toEqual(g.imports.AAA)
  expect(one.exports.book).toEqual(g.exports.AAA)
  for (const keys of [[], ['AAA', 'MYT'], ['S19']]) expect(analyse(g, keys, available)).toBeNull()
  const gap = analyse(g, ['EEE'], available)!
  expect(gap.exports.hhi).toBeNull()
  expect(gap.imports.first).toBeNull()
  expect(analyse(g, ['EEE', 'BBB'], available)!.exports.gaps).toEqual(['EEE'])
  expect(
    blocRows(defaults, [{ ...roster('custom:EEE'), result: gap }], { EEE: 'Test' }, 'Test')[2][10],
  ).toBeNull()
})
test('custom membership, overlap and strategic unions are sets', () => {
  expect(custom(['BBB', 'AAA', 'AAA'])).toBe('custom:AAA,BBB')
  expect(common(presets.eu27.codes, presets.g7.codes).sort()).toEqual(['DEU', 'FRA', 'ITA'])
  expect(members('batteries', 'clean')).toHaveLength(6)
  expect(members('batteries', 'clean').filter((k) => k === '850760')).toHaveLength(1)
})
test('fixed rosters and comparison survive changing years and share links', () => {
  expect(Object.values(presets).map((p) => new Set(p.codes).size)).toEqual([27, 7, 5, 10, 4])
  for (const year of [2022, 2023, 2024]) {
    const choice = {
      ...defaults,
      a: 'brics5',
      b: custom(['DEU', 'BRA']),
      product: 'clean',
      extra: 'batteries',
      year,
    }
    const params = new URLSearchParams('view=blocs')
    writeChoice(params, choice)
    expect(readChoice(params)).toEqual(choice)
    expect(roster(readChoice(params)!.a).codes).toEqual(['BRA', 'RUS', 'IND', 'CHN', 'ZAF'])
  }
  for (const invalid of [
    'sy=2021',
    'bloc=constructor',
    'hs=__proto__',
    'bloc=custom:AAA,',
    'union=clean',
    'side=other',
  ])
    expect(readChoice(new URLSearchParams('view=blocs&' + invalid))).toBeNull()
})
