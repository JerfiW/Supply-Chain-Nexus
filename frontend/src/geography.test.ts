import {expect,test} from 'vitest'
import {directory,regions} from './geography'

test('each selectable area has a unique name and usable geometry',()=>{
  expect(new Set(regions.map(r=>r.name)).size).toBe(177)
  for(const region of regions){
    expect(region.shape).toMatch(/^M/)
    expect(region.center.every(Number.isFinite)).toBe(true)
  }
})


test('separates map IDs, source-specific entries and residuals',()=>{
  const entries=directory({
    FRA:{name:'France',numeric:'250'}, SGP:{name:'Singapore',numeric:'702'},
    CHI:{name:'Channel Islands',numeric:null}, XKX:{name:'Kosovo',numeric:null},
    S19:{name:'Other Asia, nes',numeric:null}
  })
  expect(entries.filter(x=>x.code && x.region).map(x=>x.code)).toEqual(['FRA','XKX'])
  expect(entries.filter(x=>!x.region).map(x=>x.code)).toEqual(['CHI','SGP'])
  expect(entries.some(x=>x.code==='S19')).toBe(false)
  expect(entries.find(x=>x.name==='Taiwan')?.code).toBeUndefined()
  expect(()=>directory({AAA:{name:'A',numeric:'001'},BBB:{name:'B',numeric:'001'}})).toThrow()
})
