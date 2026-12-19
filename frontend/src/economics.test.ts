import { expect, test } from 'vitest'
import { change, format, graph, missing, scale, share, value } from './economics'
import { connection, regions } from './geography'

test('uses the reporter’s direction total, including residuals', () => {
  const flows = graph({ A: { B: 40, C: 60 }, B: { A: 20 }, S19: { B: 10, A: 80 } })
  const data = { graph: flows, columns: [] }
  expect(value(data, 'B', 'from', 'A')).toBe(80)
  expect(value(data, 'A', 'to', 'B')).toBe(40)
  expect(value(data, 'A', 'from', 'B')).toBe(20)
  expect(value(data, 'C', 'to', 'A')).toBeNull()
  expect(share(flows.imports.A, 'C')).toBeNull()
  expect(share({ total: 0, partners: {} }, 'B')).toBeNull()
  expect(() => graph({ A: { B: -10 } })).toThrow()
})

test('column names determine coverage, with explicit missing and zero states', () => {
  const period = { columns: ['goodsTradePct', 'tradePct'], wdi: { X: [null, 0] } }
  expect(value(period, 'X', 'tradePct', '')).toBe(0)
  expect(value(period, 'X', 'goodsTradePct', '')).toBeNull()
  expect(value(period, undefined, 'tradePct', '')).toBeNull()
  expect(change(null, 0)).toBeNull()
  expect(change(0, 1)).toBe(-1)
  expect(format(0, 'importsPct')).toBe('0.00%')
  expect(format(0.0001, 'from')).not.toBe('0.00%')
  expect(format(-1.125, 'from', true)).toBe('-1.13 pp')
  expect(format(0.0125, 'marketHhi', true)).toBe('+0.0125')
})

test('the legend matches bin edges and missingness', () => {
  const levels = scale('tradePct', false)
  expect(levels.fill(null)).toBe(missing)
  expect(levels.fill(0)).not.toBe(missing)
  levels.ticks.forEach((t, i) => expect(levels.fill(t)).toBe(levels.colors[i + 1]))
  expect(levels.fill(313)).toBe(levels.colors.at(-1))
  const diverging = scale('from', true)
  expect(diverging.fill(-5)).not.toBe(diverging.fill(5))
})

test('globe land and link segments do not bridge the date line', () => {
  const country = (name: string) => regions.find((r) => r.name === name)!
  const lines = connection(country('Japan'), country('United States of America'), 20).geometry
    .coordinates
  expect(lines.length).toBeGreaterThan(1)
  for (const name of ['Russia', 'Fiji']) {
    const g = country(name).geometry
    if (g.type === 'MultiPolygon') lines.push(...g.coordinates.flat())
  }
  for (const line of lines) {
    expect(line.every(([x], i) => !i || Math.abs(x - line[i - 1][0]) <= 180)).toBe(true)
  }
})
