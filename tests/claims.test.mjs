import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync,writeFileSync,mkdirSync} from 'node:fs'
import {basename,dirname,join,resolve} from 'node:path'
import {execFile,execFileSync} from 'node:child_process'
import {promisify} from 'node:util'
import {dateIndex,overlaps,validateIssue,validateRegistry} from '../tools/claims.mjs'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0001.json',import.meta.url),'utf8'))
const second={...issue,id:'ATLAS-0002',owner:'worker-2',branch:'history/bourg-1495',brief:'docs/research/bourg-1495.md'}
const entry=(issue,status='claimed')=>({issue,status})
const probe=(bounds,from=second.from,until=second.until)=>({...second,bounds:[bounds],from,until})

test('claim coverage includes nested places, partially shared months and verified areas',()=>{
  const inside=probe([.981,47.41,.985,47.412],'1495-11-30','1496-11-01')
  assert.equal(overlaps(issue,inside),true)
  assert.equal(overlaps(inside,issue),true)
  assert.equal(overlaps(issue,probe([-.7,44,4,52])),true)
  assert.equal(overlaps(issue,probe([.997,47.4,1,47.5])),false)
  assert.equal(overlaps(issue,{...inside,from:issue.until}),false)
  assert.equal(overlaps(issue,{...inside,from:'1480-01-01',until:issue.from}),false)
  const verified={issue,status:'verified',head:'a'.repeat(40),reviewer:'main-thread',receipt:'b'.repeat(64)}
  assert.throws(()=>validateRegistry([entry(inside),verified]),/Conflict/)
  assert.doesNotThrow(()=>validateRegistry([entry(inside),entry(issue,'released')]))
  assert.throws(()=>validateRegistry([entry(issue,'released'),entry(issue)]),/Duplicate issue/)
})
test('dateline, multiple cells, BCE dates, calendar validation and malformed geometry',()=>{
  const dateline=probe([174,-30,-179,-2])
  const far=probe([-96,-24,-88,-19])
  assert.ok(overlaps(dateline,probe([-179.5,-23,-169,-18])))
  assert.ok(overlaps(dateline,probe([179,-21,180,-19])))
  assert.ok(overlaps({...dateline,bounds:[...dateline.bounds,...far.bounds]},far))
  assert.ok(!overlaps(dateline,far))
  assert.ok(dateIndex('-12000-12-31')<dateIndex('-0001-12-31'))
  assert.ok(dateIndex('-0001-12-31')<dateIndex('0001-01-01'))
  assert.ok(dateIndex('1600-02-29'))
  for(const d of ['1495-02-29','1495-03-32','0000-01-01','1495-11-31','1495-00-01','year']){
    assert.throws(()=>dateIndex(d))
  }
  for(const b of [[0,0,NaN,1],[0,0,1,95],[180,0,-180,2],[10,0,10,5],[1,1,2,1]]){
    assert.throws(()=>validateIssue(probe(b)))
  }
})
const cli=resolve('tools/claims.mjs')
function scratch(t){
  const parent=resolve('test-results')
  mkdirSync(parent,{recursive:true})
  const cwd=mkdtempSync(join(parent,'atlas-claims-test-'))
  t.after(()=>{
    if(dirname(cwd)===parent&&/^atlas-claims-test-[A-Za-z0-9]{6}$/.test(basename(cwd)))rmSync(cwd,{recursive:true,force:true})
  })
  const git=(...args)=>execFileSync('git',['-c','user.name=Ledger Test','-c','user.email=test@localhost',...args],{encoding:'utf8',cwd,stdio:'pipe'}).trim()
  git('init','-q','-b',issue.branch)
  for(const dir of ['docs/issues','docs/review','docs/research'])mkdirSync(join(cwd,dir),{recursive:true})
  const run=(...args)=>execFileSync(process.execPath,[cli,...args],{cwd,stdio:'pipe',encoding:'utf8'}).trim()
  const put=(file,text)=>writeFileSync(join(cwd,file),text)
  for(const x of [issue,second])put('docs/issues/'+x.id+'.json',JSON.stringify(x))
  return {cwd,git,run,put}
}
test('two processes requesting the same plot and quarter get exactly one claim',async t=>{
  const {git,cwd,run}=scratch(t)
  assert.throws(()=>run('check'),/Missing local atlas-claims/)
  const a=promisify(execFile)
  const result=await Promise.allSettled([issue,second].map(i=>a(process.execPath,[cli,'claim','docs/issues/'+i.id+'.json'],{cwd})))
  assert.equal(result.filter(r=>r.status==='fulfilled').length,1)
  const rows=JSON.parse(git('show','atlas-claims:registry.json'))
  assert.equal(rows.length,1)
  assert.match(run('check'),/claimed/)
})
test('the lead claims a review, checks code and brief, then binds the receipt to the exact commit',t=>{
  const {run,git,put}=scratch(t)
  run('claim','docs/issues/'+issue.id+'.json')
  put('docs/review/ATLAS-0001.md',issue.id+' '+issue.brief)
  git('add','docs');git('commit','-qm','work without brief')
  assert.throws(()=>run('review',issue.id,git('rev-parse','HEAD')))
  put(issue.brief,'## Evidence\nhttps://example.org/archival-entry\n')
  git('add','docs');git('commit','-qm','supply brief')
  const head=git('rev-parse','HEAD')
  put('receipt.md',`${issue.id} ${head}\n## Evidence\n## Code\n## Limitations\n## Decision\nVERIFIED\n`)
  assert.throws(()=>run('verify',issue.id,head,'receipt.md'))
  run('review',issue.id,head)
  assert.match(run('list'),/in-review/)
  assert.throws(()=>run('verify',issue.id,head,'receipt.md'))
  const report=`${issue.id} ${head}\n## Evidence\nExamined the record.\n## Code\nReviewed the patch.\n## Limitations\nSynthetic project.\n## Decision\n`
  put('receipt.md',report+'UNVERIFIED\n')
  assert.throws(()=>run('verify',issue.id,head,'receipt.md'))
  put('receipt.md',report+'VERIFIED\n')
  run('verify',issue.id,head,'receipt.md')
  assert.match(run('check'),/verified/)
  assert.equal(git('rev-parse','HEAD'),head)
  assert.match(git('show','atlas-claims:review-ATLAS-0001.md'),new RegExp(head))
  git('commit','--allow-empty','-qm','new author commit')
  assert.match(run('list'),/stale/)
  assert.throws(()=>run('check'))
  assert.throws(()=>run('review',issue.id,head))
})
