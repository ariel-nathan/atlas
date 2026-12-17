import test from 'node:test'
import assert from 'node:assert/strict'
import {formatYear,validYear,yearFrom} from '../src/jerusalem/chronology.ts'
import {dateIndex} from '../tools/claims.mjs'

test('The ledger and display agree across the civil era boundary',()=>{
  const starts=['-1700-01-01','-0701-01-01','-0001-12-31','0001-01-01','0030-01-01','0200-01-01','1490-01-01','1980-01-01']
  const years=starts.map(yearFrom)
  assert.deepEqual(years,[-1700,-701,-1,1,30,200,1490,1980])
  assert.deepEqual(years.map(formatYear),['1700 BCE','701 BCE','1 BCE','1 CE','30 CE','200 CE','1490','1980'])
  const keys=starts.map(dateIndex)
  for(let i=1;i<keys.length;i++)assert.ok(keys[i]>keys[i-1])
})
test('Invalid and ambiguous era labels are rejected',()=>{
  for(const y of [0,-0,Infinity,NaN,1.2,1000000]){
    assert.equal(validYear(y),false)
    assert.throws(()=>formatYear(y),RangeError)
  }
  for(const s of ['-0000-01-01','0000-01-01','701-01-01','701 BCE',''])assert.throws(()=>yearFrom(s),RangeError)
})
