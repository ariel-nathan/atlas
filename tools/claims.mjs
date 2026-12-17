/**
 * Manual lead operations. The claim ledger lives on a separate ref so a
 * verification can point at the exact author commit, without changing it.
 * Git plumbing and Node built-ins. Only the explicit check-hosted command
 * reads the configured remote. This tool never pushes or changes a checkout.
 */
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export const registry='refs/heads/atlas-claims'
const requireValue=(ok,message)=>{if(!ok)throw Error(message)}
const states=new Set(['claimed','in-review','verified','released'])
const digest=s=>createHash('sha256').update(s).digest('hex')
const name=/^ATLAS-[0-9]{4,10}$/
const shortRef=/^history\/[a-z][a-z0-9-]{2,70}$/
const oid=/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/
const lead='main-thread'
const receiptPath=id=>'review-'+id+'.md'
const defPath=id=>'docs/issues/'+id+'.json'

export function dateIndex(date) {
  const match=typeof date==='string'&&/^(-?[0-9]{4,6})-(\d\d)-(\d\d)$/.exec(date)
  requireValue(match,'Use a signed year, month and day for the claim')
  const y=Number(match[1]),m=Number(match[2]),d=Number(match[3])
  const proleptic=y<0?y+1:y
  const leap=proleptic%4===0&&(proleptic%100!==0||proleptic%400===0)
  const max=[0,31,leap?29:28,31,30,31,30,31,31,30,31,30,31]
  requireValue(y&&m>=1&&m<=12&&d>=1&&d<=max[m],'Invalid claim date '+date)
  return (proleptic*12+m)*32+d
}

export function validateIssue(d) {
  requireValue(d&&typeof d.id==='string'&&name.test(d.id),'Missing ATLAS issue ID')
  for(const key of ['owner','place','period','focus','branch','brief'])requireValue(
    typeof d[key]==='string'&&d[key].trim(),'Missing '+key)
  requireValue(shortRef.test(d.branch)&&d.brief==='docs/research/'+d.branch.slice(8)+'.md','Branch and brief must share a unique slug')
  requireValue(dateIndex(d.from)<dateIndex(d.until),'Invalid or empty interval')
  requireValue(Array.isArray(d.bounds)&&d.bounds.length>0,'A place must have a footprint')
  for(const box of d.bounds) {
    requireValue(Array.isArray(box)&&box.length===4&&box.every(Number.isFinite),'Expected [west,south,east,north]')
    const [w,s,e,n]=box
    requireValue(w>=-180&&w<180&&e<=180&&e> -180&&w!==e&&s<n&&s>=-90&&n<=90,'Invalid longitude or latitude extent')
  }
  return d
}
const split=([w,s,e,n])=>w<e?[[w,s,e,n]]:[[w,s,180,n],[-180,s,e,n]]
export function overlaps(a,b) {
  validateIssue(a);validateIssue(b)
  if(dateIndex(a.until)<=dateIndex(b.from)||dateIndex(b.until)<=dateIndex(a.from))return false
  const right=b.bounds.flatMap(split)
  return a.bounds.flatMap(split).some(([w,s,e,n])=>right.some(([x,y,u,v])=>w<u&&e>x&&s<v&&n>y))
}
export function validateRegistry(entries) {
  requireValue(Array.isArray(entries),'Malformed registry')
  for(const [i,a] of entries.entries()) {
    validateIssue(a.issue)
    requireValue(states.has(a.status),'Unknown claim state')
    if(a.status==='in-review'||a.status==='verified'){
      requireValue(oid.test(a.head)&&a.reviewer===lead,'Unassigned review')
    }
    if(a.retained!==undefined){
      requireValue(a.status==='in-review'&&oid.test(a.retained),'Invalid retained approval')
    }
    if(a.status==='verified')requireValue(/^[a-f0-9]{64}$/.test(a.receipt),'Missing review receipt')
    for(let j=0;j<i;j++){
      const b=entries[j]
      requireValue(a.issue.id!==b.issue.id,'Duplicate issue '+a.issue.id)
      requireValue(a.issue.branch!==b.issue.branch,'Duplicate branch '+a.issue.branch)
      if(a.status!=='released'&&b.status!=='released'){
        requireValue(!overlaps(a.issue,b.issue),'Conflict with '+b.issue.id+' ('+b.issue.owner+')')
      }
    }
  }
  return entries
}

const git=(args,input)=>execFileSync('git',args,{encoding:'utf8',input,stdio:['pipe','pipe','pipe'],windowsHide:true})
const show=(rev,path)=>git(['show',rev+':'+path])
const resolveRef=ref=>git(['rev-parse','--verify','--end-of-options',ref+'^{commit}']).trim()
const canonical=s=>s.replaceAll('\r\n','\n')
function validateReport(text,issue,head){
  requireValue(text.includes(head)&&text.includes(issue.id),'Name the issue and full review commit')
  const sections=new Map()
  for(const part of text.split(/^## /m).slice(1)){
    const line=part.indexOf('\n')
    const title=part.slice(0,line).trim()
    requireValue(!sections.has(title),'Duplicate review section '+title)
    sections.set(title,part.slice(line+1).trim())
  }
  for(const title of ['Evidence','Code','Limitations','Decision']){
    requireValue(sections.get(title),'Missing or empty review section '+title)
  }
  requireValue(sections.get('Decision').split('\n')[0].trim()==='VERIFIED','Expected a positive decision on its own line')
}
function previous(){
  const ref=git(['for-each-ref','--format=%(objectname)',registry]).trim()
  if(!ref)return {ref,entries:[]}
  const entries=validateRegistry(JSON.parse(show(ref,'registry.json')))
  for(const a of entries){
    if(a.status!=='verified'&&!a.retained)continue
    const prior=a.retained||ref
    const row=a.retained?JSON.parse(show(prior,'registry.json')).find(r=>r.issue.id===a.issue.id):a
    requireValue(row?.status==='verified'&&JSON.stringify(row.issue)===JSON.stringify(a.issue),'Unconfirmed prior coverage for '+a.issue.id)
    const report=show(prior,receiptPath(a.issue.id))
    requireValue(digest(report)===row.receipt,'Invalid receipt for '+a.issue.id)
    validateReport(report,a.issue,row.head)
  }
  return {ref,entries}
}
function writeLedger(ref,entries,what,report){
  validateRegistry(entries)
  const files=[['registry.json',JSON.stringify(entries,null,2)+'\n']]
  for(const a of entries)if(a.status==='verified'){
    const path=receiptPath(a.issue.id)
    files.push([path,report?.id===a.issue.id?report.text:show(ref,path)])
  }
  const input=files.map(([file,contents])=>`100644 blob ${git(['hash-object','-w','--stdin'],contents).trim()}\t${file}\n`).join('')
  const tree=git(['mktree'],input).trim()
  const head=git(['-c','user.name=Atlas Review','-c','user.email=atlas-review@users.noreply.github.com','commit-tree',tree,...(ref?['-p',ref]:[]),'-m',what]).trim()
  // Compare-and-swap is the only operation that grants a claim. Two competing
  // editors cannot each obtain the same interval from the same old revision.
  try{git(['update-ref',registry,head,ref||'0'.repeat(head.length)])}
  catch{throw Error('Claim not granted. The ledger changed or is not writable. Read it again.')}
  return head
}
function verifyWork(issue,head) {
  const actual=resolveRef('refs/heads/'+issue.branch)
  requireValue(actual===head,'Head changed. Claim a fresh review on the exact branch tip.')
  requireValue(JSON.stringify(JSON.parse(show(head,defPath(issue.id))))===JSON.stringify(issue),'Issue scope differs from the claim')
  const brief=show(head,issue.brief)
  requireValue(brief.includes('https://')&&brief.includes('## '),'Submit a historical brief with linked evidence')
  const pr=show(head,'docs/review/'+issue.id+'.md')
  requireValue(pr.includes(issue.id)&&pr.includes(issue.brief),'Include the issue and brief in the pull request')
}
// Compare one advertisement, without updating any local or remote refs.
// A lead can pass a known parent ledger before an ordinary publication.
// Without the argument, only the exact local ledger may be on the host.
function advertised(remote,ref,entries,parent) {
  requireValue(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(remote)&&git(['remote']).trim().split(/\r?\n/).includes(remote),
    'Specify a configured remote name')
  const expected=parent??ref
  requireValue(oid.test(expected),'Pass the full parent ledger ID')
  if(expected!==ref){
    try{git(['merge-base','--is-ancestor',expected,ref])}
    catch{throw Error('Local ledger does not descend from the proposed parent')}
  }
  const reply=git(['ls-remote','--refs',remote,registry,'refs/heads/history/*'])
  const remoteTips=new Map(reply.trim().split(/\r?\n/).map(row=>row.split('\t').reverse()))
  requireValue(remoteTips.get(registry)===expected,'Hosted ledger differs from the expected revision')
  for(const a of entries){
    if(!a.head)continue
    const src='refs/heads/'+a.issue.branch
    requireValue(remoteTips.has(src),'Missing hosted author branch for '+a.issue.id)
    requireValue(remoteTips.get(src)===a.head,'Hosted author head changed for '+a.issue.id)
  }
  requireValue(resolveRef(registry)===ref,'The local ledger changed during the hosted check')
  console.log('Observed '+remote+' at '+expected)
}

export function operate([command,arg,head,extra]) {
  const {ref,entries}=previous()
  const audit=command==='check'||command==='check-hosted'
  if(command==='list'||audit){
    if(audit)requireValue(ref,'Missing local atlas-claims branch. Retrieve the authoritative ledger before checking submissions.')
    for(const a of entries){
      let status=a.status
      if(a.head){
        let current
        try{current=resolveRef('refs/heads/'+a.issue.branch)}
        catch{if(command==='check-hosted')throw Error('Missing local author branch for '+a.issue.id)}
        if(current!==a.head)status='stale'
      }
      console.log(a.issue.id,status,a.issue.place,a.issue.period,a.issue.owner,a.head||'')
      if(audit){
        requireValue(status!=='stale','Review requires a fresh head')
        if(a.head)verifyWork(a.issue,a.head)
      }
    }
    if(command==='check-hosted')advertised(arg??'origin',ref,entries,head)
    return
  }
  if(command==='claim'){
    const issue=validateIssue(JSON.parse(readFileSync(arg,'utf8')))
    entries.push({issue,status:'claimed',claimedAt:new Date().toISOString()})
    return writeLedger(ref,entries,'Assign '+issue.id+' to '+issue.owner)
  }
  const a=entries.find(e=>e.issue.id===arg)
  requireValue(a&&a.status!=='released','Expected an active ATLAS issue')
  if(command==='release'){
    requireValue(a.status!=='verified'&&!a.retained&&head?.trim(),'Verified coverage is retained. Releasing other work requires a reason.')
    a.status='released';a.reason=head
    delete a.head;delete a.reviewer
    return writeLedger(ref,entries,'Release '+arg)
  }
  requireValue(oid.test(head),'Pass the full Git commit ID')
  verifyWork(a.issue,head)
  if(command==='review'){
    if(a.head===head&&a.status==='verified')throw Error('This revision has already been verified')
    // Keep the ledger commit containing the previous positive decision.
    // The old report is deliberately absent from the current receipt tree.
    if(a.status==='verified')a.retained=ref
    a.head=head;a.reviewer=lead;a.status='in-review';a.reviewedAt=new Date().toISOString()
    delete a.receipt;delete a.verifiedAt
    return writeLedger(ref,entries,'Claim main-thread review of '+arg+' at '+head)
  }
  if(command==='verify'){
    requireValue(a.status==='in-review'&&a.head===head&&a.reviewer===lead,'Claim this revision for review first')
    const text=canonical(readFileSync(extra,'utf8'))
    validateReport(text,a.issue,head)
    delete a.retained
    a.receipt=digest(text);a.status='verified';a.verifiedAt=new Date().toISOString()
    return writeLedger(ref,entries,'Record main-thread verification of '+arg+' at '+head,{id:arg,text})
  }
  throw Error('Use claim, review, verify, check, check-hosted, release or list')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{const result=operate(process.argv.slice(2));if(result)console.log(result)}
  catch(e){console.error(e.message);process.exitCode=1}
}
