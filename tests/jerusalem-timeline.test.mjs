import assert from 'node:assert/strict'
import test from 'node:test'
import {timelineLayout} from '../src/jerusalem/timeline.ts'
test('Dense historical labels cannot overlap their row or displace the selected date',()=>{
  for(const count of [2,12,15,24,31,57])for(const width of [168,212,260,304,390,429,500,696,820,960,1174]){
    for(let active=0;active<count;active++){
      const other=(active+1)%count
      const {labels,stacked}=timelineLayout(count,width,active,other)
      assert.ok(labels[active]>=0)
      assert.ok(labels[other]>=0)
      const last=[-Infinity,-Infinity]
      for(const [i,row] of labels.entries()){
        if(row<0)continue
        assert.ok(stacked||row===0)
        const x=i*width/(count-1)
        assert.ok(x-last[row]>=(width<430?31:41)-1e-8)
        last[row]=x
      }
    }
  }
})
test('Wide timelines show all years in a single row',()=>{
  for(const count of [15,24,36]){
    const {labels,stacked,compact}=timelineLayout(count,count*63,0,-1)
    assert.deepEqual(labels,new Array(count).fill(0))
    assert.equal(stacked,false)
    assert.equal(compact,false)
  }
})
