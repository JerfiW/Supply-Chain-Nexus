import {expect,test} from 'vitest'
import {regions} from './geography'

test('each selectable area has a unique name and usable geometry',()=>{
  expect(new Set(regions.map(r=>r.name)).size).toBe(177)
  for(const region of regions){
    expect(region.shape).toMatch(/^M/)
    expect(region.center.every(Number.isFinite)).toBe(true)
  }
})
