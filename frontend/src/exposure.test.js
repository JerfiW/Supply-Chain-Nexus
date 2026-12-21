import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { compatible, exposure, exportRows, unusual } from './exposure'

const read = path => JSON.parse(readFileSync('public/data/' + path + '.json','utf8'))
const index = read('industry/index')
const names = read('tiva/index').areas
const lens = { exporter:'C29', source:'C26', origin:'CHN', tab:'exposure' }
const de = read('tiva/DEU')
const detail = read('industry/DEU')

test('uses 2024 EXGR, retaining the published foreign share and nested origin detail',()=>{
  const result = exposure(index,de,detail,'DEU',lens)
  expect(result).toMatchObject({gross:192002.779,foreign:43997.971,published:22.915})
  expect(result.selected.value).toBe(4811.433)
  expect(result.selected.share).toBeCloseTo(2.5059184169,9)
  expect(result.cell.value).toBe(356.852)
  expect(result.cell.share).toBeCloseTo(0.1858577266,9)
  expect(result.parts).toHaveLength(6)
  expect(result.specific[1]).toMatchObject({area:'USA',value:149.023})
  expect(result.all[0]).toEqual(result.selected)
  expect(result.all.map(r=>r.area).sort()).toEqual(index.areas.filter(k=>k!=='DEU').sort())
  const [,total,...rows] = exportRows(result,'DEU',lens,names,result.all)
  expect(total[9]).toBe('EXGR_FVA')
  expect(rows.length).toBe(82+6)
  expect(new Set(rows.map(r=>r[5]+r[7])).size).toBe(rows.length)
  expect(rows.every(r=>r[9]==='EXGRVA' && r[11]===192002.779)).toBe(true)
})

test('rejects domestic, aggregate, incompatible period, source and release pairs',()=>{
  for (const patch of [{origin:'DEU'},{origin:'ROW'},{origin:'W'},{exporter:'C'},{source:'_T'}])
    expect(exposure(index,de,detail,'DEU',{...lens,...patch})).toBeNull()
  for (const patch of [{year:2023},{edition:2025},{unit:'USD'},{measure:'EXGR'}])
    expect(compatible({...index,...patch})).toBe(false)
  expect(compatible(index,{})).toBe(false)
  const augmented = {...detail,C29:{...detail.C29,ROW:{C26:1e10},DEU:{C26:1e11}}}
  expect(exposure(index,de,augmented,'DEU',lens).specific).toHaveLength(82)
})

test('preserves signed estimates and distinguishes missing estimates from zero',()=>{
  const signed = exposure(index,read('tiva/FRA'),read('industry/FRA'),'FRA',
    {...lens,origin:'ISL',source:'C20'})
  expect(signed.cell.value).toBe(-0.002)
  expect(signed.cell.share).toBeLessThan(0)
  expect(unusual(-0.002,signed.cell.share)).toBe(true)
  expect(unusual(10,110)).toBe(true)
  const zero = exposure(index,read('tiva/BRN'),read('industry/BRN'),'BRN',lens)
  expect([zero.gross,zero.foreign,zero.cell.value]).toEqual([0,0,0])
  expect([zero.published,zero.cell.share,zero.selected.share]).toEqual([null,null,null])
  const gaps = exposure(index,{origins:{},series:{}},{},'DEU',lens)
  expect(gaps.cell.value).toBeNull()
  expect(gaps.selected.share).toBeNull()
  const negative = structuredClone(de)
  negative.series.C29[29][0] = -1
  expect(exposure(index,negative,detail,'DEU',lens).cell.share).toBeNull()
})
