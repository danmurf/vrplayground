import assert from 'node:assert/strict'
import {flight,clock,doi,pdi,end,phases,dustStrength} from './flight.js'

assert.deepEqual([0,doi,pdi,end].map(clock),['100:12:00','101:36:14','102:33:05','102:45:40'])
for(const [i,[t]] of phases.entries())assert.equal(flight(t).phase,i)
let last=flight(0)
for(let tick=1;tick<=end*10;tick++){
  const f=flight(tick/10)
  assert.ok(f.distance<last.distance)
  assert.ok(f.alt>=0&&f.alt<=last.alt)
  assert.ok(Number.isFinite(f.roll+f.pitch+f.lon+f.lat+f.rate))
  if(f.t>pdi){
    assert.ok(Math.abs((last.distance-f.distance)*10-(f.speed+last.speed)/2)<.01)
    assert.ok(Math.abs((f.alt-last.alt)*10-last.rate)<.1)
  }
  last=f
}
assert.deepEqual([last.alt,last.rate,last.speed,last.distance,last.lat,last.lon],[0,0,0,0,.674,23.473])

assert.equal(dustStrength(flight(end-60)),0)
assert.ok(dustStrength(flight(end-30))>0)
assert.equal(dustStrength(flight(end-3)),1)
assert.ok(dustStrength(flight(end-1))<1)
assert.equal(dustStrength(flight(end)),0)
