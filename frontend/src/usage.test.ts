import { expect, test } from 'vitest'
import { eligible, tracker } from './usage'
import { example, sensitivity } from './scenarios'
test('sensitivity endpoints, zero shock, duration and missing amounts', () => {
  const rows = sensitivity(example, 40, 100)
  expect(rows.map((x) => x.recovery)).toEqual([0, 25, 30, 50, 75, 100])
  expect(rows.map((x) => x.net)).toEqual([20, 15, 14, 10, 5, 0])
  expect(sensitivity({ ...example, recovery: 25, months: 6 }, 40, 100)).toHaveLength(5)
  expect(sensitivity({ ...example, months: 6 }, 40, 100)[0].net).toBe(10)
  expect(sensitivity({ ...example, severity: 0 }, 40, 100).every((x) => x.net === 0)).toBe(true)
  expect(sensitivity(example, null, 0).every((x) => x.percent === null && x.net === null)).toBe(
    true,
  )
})
test('only approved labels, no duplicates or extra fields, stop and blocked transport', () => {
  const id = '11111111-2222-3333-4444-555555555555'
  expect(eligible(id, 'https://jerfiw.github.io', false)).toBe(true)
  expect(eligible(id, 'https://jerfiw.github.io', true)).toBe(false)
  expect(eligible('', 'https://jerfiw.github.io', false)).toBe(false)
  expect(eligible(id, 'http://localhost', false)).toBe(false)
  const sent: string[] = []
  const t = tracker(async (b) => {
    sent.push(b)
    throw Error('offline')
  }, id)
  t.feature('recovery-table')
  for (const v of [
    'explorer',
    'explorer',
    'supply',
    'blocs',
    'tiva',
    'lab',
    'lab',
    '?area=Germany',
  ])
    t.visit(v)
  t.feature('850760')
  t.feature('recovery-table')
  t.stop()
  t.feature('recovery-table')
  expect(sent).toHaveLength(6)
  expect(sent.join()).not.toMatch(/Germany|850760|referrer|title/)
  expect(JSON.parse(sent[5]).payload).toEqual({
    hostname: 'jerfiw.github.io',
    website: id,
    url: '/Supply-Chain-Nexus/lab',
    name: 'recovery-table',
  })
})

import { decode, lifetime } from './usage'
test('both choices expire without renewal and invalid records fail closed', () => {
  expect(lifetime).toBe(7776000000)
  for (const allow of [true,false]) {
    const raw = JSON.stringify({allow, until:lifetime})
    expect(decode(raw,0)?.allow).toBe(allow)
    expect(decode(raw,lifetime-1)?.allow).toBe(allow)
    expect(decode(raw,lifetime)).toBeNull()
    expect(decode(raw,-1)).toBeNull()
  }
  for(const raw of [null,'bad','{}','{"allow":"true","until":42}']) expect(decode(raw,0)).toBeNull()
})
