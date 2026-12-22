import { expect, test } from 'vitest'
import { graph } from './economics'
import { example } from './scenarios'
import { csv } from './profile'
import {
  economy,
  history,
  trade,
  tivablock,
  hypothetical,
  number,
  exportRows,
  covers,
  encodeBrief,
  decodeBrief,
  standard,
  scope,
} from './briefModel'

const names = { DEU: 'Germany', CHN: 'China', S19: 'Other Asia, nes', FRA: 'France' }
const g = graph({ CHN: { DEU: 40 }, S19: { DEU: 60 }, DEU: { CHN: 5, FRA: 15 } })
const p = { columns: ['growthPct', 'population', 'tradePct'], wdi: { DEU: [0, 100, 25] } }
const settings = {
  ...standard,
  peer: 'CHN',
  product: 'batteries',
  extra: 'clean',
  activity: 'C29',
  scenario: true,
}
test('briefing options round trip and malformed selections fail closed', () => {
  expect(decodeBrief(encodeBrief(settings))).toEqual(settings)
  for (const key of [
    'v2',
    '1~1',
    encodeBrief({ ...settings, product: 'constructor' }),
    encodeBrief({ ...settings, extra: 'batteries' }),
    encodeBrief({ ...settings, partners: false }),
  ])
    expect(decodeBrief(key)).toBeNull()
  expect(scope('clean', 'batteries', {}).match(/850760/g)).toHaveLength(1)
})
test('overview and history never fill gaps and retain zero growth', () => {
  const b = economy(p, 'DEU', 2024)
  expect(b.lines[3]).toMatchObject({ year: 2024, unit: 'annual %', value: 0 })
  expect(b.lines[0].value).toBeNull()
  expect(number(0, 'annual %')).toBe('0%')
  expect(number(null, 'current USD')).toBe('Unavailable')
  expect(
    history(
      [
        { year: 2023, columns: [] },
        { year: 2024, ...p },
      ],
      'DEU',
    ).lines.map((l) => l.value),
  ).toEqual([null, 25])
  const text = csv(exportRows([b], names.DEU, 'DEU', '2026-12-21', 'https://example.org', ''))
  expect(text).toContain('"Nominal GDP","current USD",,')
  expect(text).toContain('"Real GDP growth","annual %",0,')
  expect(text).toContain('creativecommons.org')
  expect(text).toContain('World Development Indicators')
})
test('BACI shares use the same scope, direction and residual areas', () => {
  const b = trade(g, 'DEU', names, 2024, 'FRA')
  expect(b.by).toContain('provisional')
  expect(
    b.lines.filter((l) => l.partner === 'CHN').map((l) => [l.value, l.denominator, l.share]),
  ).toEqual([
    [40, 100, 40],
    [5, 20, 25],
  ])
  expect(b.lines.find((l) => l.label === 'Supplier HHI')?.value).toBeCloseTo(0.52)
  expect(b.lines.find((l) => l.label === 'Supplier · France')?.value).toBeNull()
  expect(
    trade(g, 'DEU', names, 2023, '', 'chips')
      .lines.filter((l) => l.partner)
      .map((l) => l.partner),
  ).toEqual(['S19', 'FRA'])
})
test('TiVA uses the published share and withholds it at zero gross exports', () => {
  const b = tivablock([105, 100, -5, 61, -4.762], 'Test', 2024)
  expect(b.lines[2]).toMatchObject({ year: 2024, value: -5, unit: 'million current USD' })
  expect(b.lines[3]).toMatchObject({ value: -4.762, denominator: 105 })
  expect(tivablock([0, 0, 0, 0, 80], 'Test', 2024).lines[3].value).toBeNull()
  expect(tivablock(undefined, 'Test', 1990).lines.every((r) => r.value === null)).toBe(true)
})
test('hypothetical results are restricted to the selected reporter, direction and year', () => {
  const s = { ...example, targets: ['DEU', 'FRA'] }
  expect(covers(s, 'CHN', 2024)).toBe(false)
  expect(covers(s, 'DEU', 2023)).toBe(false)
  const b = hypothetical(s, g, ['DEU', 'FRA'], 'DEU', names, { '850760': 'test' })
  expect(b.title).toContain('Hypothetical')
  expect(b.note).toContain('China → Germany')
  expect(b.lines.map((l) => l.value)).toEqual([40, 40, 20, 6, 14, 100, 14])
  expect(covers({ ...example, mode: 'pair', direction: 'reverse' }, 'DEU', 2024)).toBe(false)
  const demand = hypothetical({ ...example, mode: 'demand', months: 6 }, g, ['DEU'], 'DEU', names, {
    '850760': 'test',
  })
  expect(demand.note).toContain('Germany → China')
  expect(demand.lines[1].value).toBe(2.5)
  expect(demand.lines[6].denominator).toBe(10)
})
