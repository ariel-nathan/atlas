import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFile,execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {basename,dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

const cli=fileURLToPath(new URL('../tools/claims.mjs',import.meta.url))
const parent=resolve(dirname(cli),'../test-results')
const ledger='refs/heads/atlas-claims'
const pair=ref=>ref+':'+ref
const definition=issue=>'docs/issues/'+issue.id+'.json'
const pushArgs=['push','--porcelain','origin',pair(ledger)]
const runAsync=promisify(execFile)

// Synthetic issue IDs. The two editing cells share the December Jerusalem seam.
const west=[35.22755,31.77705,35.23065,31.78085]
const east=[35.23065,31.77705,35.2348,31.78085]
function issue(n,changes={}){
  const slug='jerusalem-test-'+n
  return {id:'ATLAS-'+n,owner:'editor-'+n,branch:'history/'+slug,brief:'docs/research/'+slug+'.md',
    place:'Jerusalem · Church lanes',period:'December 2026',focus:'Synthetic editing claim',
    from:'2026-12-01',until:'2027-01-01',bounds:[west],...changes}
}
const market=issue(9010,{place:'Jerusalem · Old City markets',bounds:[east]})

function repository(cwd,env){
  const options={cwd,env,encoding:'utf8',windowsHide:true}
  const run=(program,...args)=>execFileSync(program,args,{...options,stdio:'pipe'}).trim()
  const git=(...args)=>run('git',...args)
  const claims=(...args)=>run(process.execPath,cli,...args)
  const put=(path,text)=>{
    const file=join(cwd,path)
    mkdirSync(dirname(file),{recursive:true})
    writeFileSync(file,text)
  }
  return {
    git,claims,put,
    tip:(ref=ledger)=>git('rev-parse','--verify',ref),
    advertised:(ref=ledger)=>git('ls-remote','--refs','--exit-code','origin',ref).split('\t')[0],
    rows:()=>JSON.parse(git('show',ledger+':registry.json')),
    claim(d){
      put(definition(d),JSON.stringify(d))
      return claims('claim',definition(d))
    },
    commit(message){
      git('add','-A')
      git('-c','user.name=Fixture','-c','user.email=fixture@localhost','commit','--allow-empty','-qm',message)
      return git('rev-parse','HEAD')
    },
    sync:(...refs)=>git('fetch','--atomic','origin',...[ledger,...refs].map(pair)),
    publish:()=>git(...pushArgs),
    publishAsync:()=>runAsync('git',pushArgs,options)
  }
}

function fixture(t,initial){
  mkdirSync(parent,{recursive:true})
  const root=mkdtempSync(join(parent,'claims-host-'))
  t.after(()=>{
    assert.equal(dirname(root),parent)
    assert.match(basename(root),/^claims-host-[a-zA-Z0-9]{6}$/)
    rmSync(root,{recursive:true,force:true,maxRetries:3})
  })

  // Never inherit a checkout, object directory, hooks or URL rewrites from the caller.
  const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!/^git_/i.test(key)))
  const config=join(root,'fixture.gitconfig')
  writeFileSync(config,'')
  Object.assign(env,{GIT_ALLOW_PROTOCOL:'file',GIT_CONFIG_GLOBAL:config,GIT_CONFIG_NOSYSTEM:'1',
    GIT_CEILING_DIRECTORIES:parent,LC_ALL:'C'})
  const setup=repository(root,env)
  const bare=join(root,'host.git')
  setup.git('init','--bare','-q','-b','main',bare)
  setup.git('init','-q','-b','main','seed')
  const seed=repository(join(root,'seed'),env)
  seed.commit('Synthetic main')
  seed.claim(initial)
  seed.git('push','--atomic',bare,pair('refs/heads/main'),pair(ledger))
  const clone=name=>{
    setup.git('clone','--no-local','-q',bare,name)
    return repository(join(root,name),env)
  }
  return {host:repository(bare,env),clone}
}

// A process launch failure or unrelated Git error is not evidence of contention.
function rejectedPush(error){
  assert.equal(error.code??error.status,1)
  assert.ok(error.stdout.includes('!\t'+pair(ledger)+'\t'),error.message)
  return true
}

test('independent claims race for one Jerusalem cell, then a disjoint writer retries from the accepted ledger',async t=>{
  const boundary='2026-12-15'
  const first=issue(9001,{until:boundary})
  const {host,clone}=fixture(t,first)
  const base=host.tip()
  const names=['Christian Street','سوق حارة النصارى','רחוב הנוצרים','Church lanes']
  const contenders=names.map((name,i)=>{
    const lead=clone('race-'+i)
    lead.sync()
    const proposal=issue(9002+i,{place:'Jerusalem · '+name,from:boundary})
    const local=lead.claim(proposal)
    assert.equal(lead.tip(ledger+'^'),base)
    return {lead,proposal,local}
  })
  const adjacent=clone('neighbor')
  adjacent.sync()
  const unpublished=adjacent.claim(market)
  assert.equal(host.tip(),base)

  // All siblings exist before any push starts. Arrival order is intentionally free.
  const results=await Promise.allSettled(contenders.map(c=>c.lead.publishAsync()))
  for(const r of results)if(r.status==='rejected')rejectedPush(r.reason)
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
  const winner=contenders[results.findIndex(r=>r.status==='fulfilled')]
  const loser=contenders[results.findIndex(r=>r.status==='rejected')]
  assert.equal(host.tip(),winner.local)
  assert.deepEqual(host.rows().map(row=>row.issue),[first,winner.proposal])

  // Even a disjoint proposal cannot replace the winning sibling. Preserve it for inspection.
  assert.throws(adjacent.publish,rejectedPush)
  assert.throws(()=>adjacent.sync(),/non-fast-forward/)
  assert.equal(adjacent.tip(),unpublished)
  const retry=clone('retry')
  retry.sync()
  const conflict=new RegExp('Conflict with '+winner.proposal.id+' \\('+winner.proposal.owner+'\\)')
  assert.throws(()=>retry.claim(loser.proposal),conflict)
  assert.throws(()=>retry.claim(issue(9009,{from:'2026-12-31',bounds:[[35.23064,31.778,35.23066,31.779]]})),conflict)
  assert.equal(retry.tip(),winner.local)
  const accepted=retry.claim(market)
  retry.publish()
  assert.equal(host.tip(),accepted)
  assert.equal(host.tip(ledger+'^'),winner.local)
  assert.deepEqual(host.rows().map(row=>row.issue),[first,winner.proposal,market])
  assert.match(retry.claims('check'),/ATLAS-9010 claimed/)
})

function report(d,head){
  return [d.id+' '+head,'## Evidence','Compared the fixture sources.','## Code','Checked this revision.',
    '## Limitations','Synthetic review only.','## Decision','VERIFIED',''].join('\n')
}

test('a source moves during publication, the lead reopens review and recovers a rejected receipt',t=>{
  const d=issue(9101)
  const source='refs/heads/'+d.branch
  const receipt='review-'+d.id+'.md'
  const {clone,host}=fixture(t,d)
  const author=clone('author')
  const lead=clone('lead')
  const submit=message=>{
    const head=author.commit(message)
    author.git('push','origin',pair(source))
    return head
  }
  author.git('switch','-c',d.branch)
  author.put(definition(d),JSON.stringify(d))
  author.put(d.brief,'## Historical context\nhttps://info.wafa.ps/Pages/Details/30094\n')
  author.put('docs/review/'+d.id+'.md',d.id+' '+d.brief)
  const v1=submit('Document the lanes')
  assert.throws(()=>lead.claims('check'),/Missing local atlas-claims/)
  lead.sync(source)
  assert.throws(()=>lead.claims('review',d.id,v1.slice(0,12)),/full Git commit ID/)
  lead.claims('review',d.id,v1)
  lead.publish()
  lead.put('report.md',report(d,v1))
  assert.match(lead.claims('check-hosted'),/Observed origin/)
  const inReview=lead.advertised()
  const old=lead.claims('verify',d.id,v1,'report.md')
  assert.throws(()=>lead.claims('check-hosted'),/Hosted ledger differs/)
  assert.match(lead.claims('check-hosted','origin',inReview),/Observed origin/)

  // A ledger fast-forward cannot lock the separate author ref. Reproduce this only on the mock host.
  author.put(definition(d),JSON.stringify({...d,bounds:[east]}))
  const v2=submit('Accidentally move the editing cell')
  lead.publish()
  assert.equal(host.tip(),old)
  assert.equal(host.tip(source),v2)
  assert.equal(lead.advertised(source),v2)
  lead.git('fetch','origin')
  assert.equal(lead.tip('refs/remotes/origin/'+d.branch),v2)
  assert.equal(lead.tip(source),v1)
  assert.match(lead.claims('check'),/ATLAS-9101 verified/)
  assert.throws(()=>lead.claims('check-hosted'),/Hosted author head changed for ATLAS-9101/)

  lead.sync(source)
  assert.match(lead.claims('list'),/ATLAS-9101 stale/)
  assert.throws(()=>lead.claims('check'),/fresh head/)
  assert.throws(()=>lead.claims('review',d.id,v1),/Head changed/)
  assert.throws(()=>lead.claims('review',d.id,v2),/Issue scope differs/)
  assert.throws(()=>lead.claims('release',d.id,'retry'),/Verified coverage is retained/)
  assert.equal(lead.tip(),old)

  author.put(definition(d),JSON.stringify(d))
  author.put(d.brief,'## Corrected context\nhttps://info.wafa.ps/Pages/Details/30094\n')
  const v3=submit('Restore the claimed area and revise the brief')
  lead.sync(source)
  assert.throws(()=>lead.claims('verify',d.id,v3,'report.md'),/Claim this revision/)
  const reopened=lead.claims('review',d.id,v3)
  lead.publish()
  assert.equal(host.rows()[0].status,'in-review')
  assert.equal(host.rows()[0].receipt,undefined)
  assert.equal(host.rows()[0].retained,old)
  assert.throws(()=>lead.claims('release',d.id,'attempted transfer'),/Verified coverage is retained/)
  assert.equal(lead.tip(),reopened)
  assert.equal(host.git('ls-tree','--name-only',ledger,'--',receipt),'')
  assert.throws(()=>lead.claim(issue(9102)),/Conflict with ATLAS-9101/)
  assert.throws(()=>lead.claims('verify',d.id,v3,'report.md'),/full review commit/)
  const revised=report(d,v3)
  lead.put('report.md',revised.replaceAll('\n','\r\n'))
  lead.claims('verify',d.id,v3,'report.md')

  // An unrelated assignment lands first. Recheck the accepted review before replaying the decision.
  const neighbor=clone('neighbor')
  neighbor.sync(source)
  assert.equal(neighbor.tip(),reopened)
  assert.throws(()=>neighbor.claims('release',d.id,'try from another clone'),/Verified coverage is retained/)
  const assigned=neighbor.claim(market)
  neighbor.publish()
  assert.throws(lead.publish,rejectedPush)
  assert.equal(host.tip(),assigned)
  const recovery=clone('recovery')
  recovery.sync(source)
  assert.equal(recovery.advertised(),assigned)
  assert.equal(recovery.advertised(source),v3)
  assert.equal(recovery.tip(source),v3)
  assert.match(recovery.claims('check'),/ATLAS-9101 in-review/)
  recovery.put('report.md',revised.replaceAll('\n','\r\n'))
  const verified=recovery.claims('verify',d.id,v3,'report.md')
  recovery.publish()

  const audit=clone('audit')
  audit.sync()
  assert.throws(()=>audit.claims('check'),/fresh head/)
  assert.throws(()=>audit.claims('check-hosted'),/Missing local author branch/)
  audit.sync(source)
  assert.match(audit.claims('check-hosted'),/Observed origin/)
  assert.equal(audit.advertised(),verified)
  assert.equal(audit.advertised(source),v3)
  assert.equal(audit.tip(),verified)
  assert.equal(audit.tip(ledger+'^'),assigned)
  assert.equal(audit.tip(source),v3)
  assert.match(audit.claims('check'),/ATLAS-9101 verified/)
  const [row,preserved]=audit.rows()
  assert.deepEqual(preserved.issue,market)
  assert.equal(row.retained,undefined)
  assert.equal(row.head,v3)
  assert.equal(row.reviewer,'main-thread')
  assert.equal(row.receipt,createHash('sha256').update(revised).digest('hex'))
  assert.equal(audit.git('show',ledger+':'+receipt),revised.trim())
  assert.equal(audit.git('show',old+':'+receipt),report(d,v1).trim())
  assert.throws(()=>audit.claim(issue(9102)),/Conflict with ATLAS-9101/)
})
