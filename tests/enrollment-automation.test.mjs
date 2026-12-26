import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,initial,controls,roles,change,payment} from '../tools/enrollment/rules.mjs'
function cleared(){
 return {...initial(),answers:Array(7).fill('no'),checks:Object.keys(controls),billing:'paid',passed:Array.from({length:32},(_,i)=>i),signoffs:roles}
}
const event={order:'DEMO-01',revision:1,environment:'fixture',status:'paid',matched:true,invoice:'paid',subscription:'active'}
test('new enrollment holds unknowns and includes review checklist',()=>{
 const p=plan(initial());assert.equal(p.checkout,false);assert.ok(p.docs.some(x=>x.id===25))
})
test('each PHI answer blocks standard checkout even with all approvals',()=>{
 for(let i=0;i<7;i++)for(const a of ['yes','unknown',null]){
  const s=cleared();s.answers[i]=a;assert.equal(plan(s).checkout,false);assert.equal(plan(s).ready,false)
 }
})
test('all 25 components route with unique document IDs, owners and pages',()=>{
 const docs=plan({...initial(),consult:true}).docs
 assert.deepEqual(docs.map(x=>x.id),Array.from({length:25},(_,i)=>i+1))
 assert.ok(docs.every(x=>x.owner&&x.page&&x.name&&x.action))
})
test('phase A excludes software license, B excludes clinical release',()=>{
 for(const [phase,id] of [['A',1],['B',21]])assert.equal(plan({...cleared(),phase}).docs.some(x=>x.id===id),false)
})
test('revisions invalidate prior evidence and stale confirmations',()=>{
 for(const k of ['auto','phase','related','consult','answers']){
 const s=change(cleared(),k,k==='phase'?'B':k==='answers'?Array(7).fill('no'):true)
 assert.equal(s.billing,'unpaid');assert.equal(s.signoffs.length,0);assert.equal(s.passed.length,0)
 assert.equal(payment({...cleared(),revision:s.revision,billing:'pending'},event).billing,'pending')
 }
})
test('all seven signatures individually required for C',()=>{
 assert.equal(plan(cleared()).ready,true)
 for(const r of roles)assert.equal(plan({...cleared(),signoffs:roles.filter(x=>x!==r)}).ready,false)
})
test('all 32 evidence items individually required for C',()=>{
 for(let i=0;i<32;i++)assert.equal(plan({...cleared(),passed:cleared().passed.filter(x=>x!==i)}).ready,false)
})
test('recurring and conflict checks conditional',()=>{
 for(const [flag,check] of [['auto','recurring'],['related','independent']]){
 const s=cleared();s.checks=s.checks.filter(x=>x!==check)
 assert.ok(plan(s).checkout);assert.equal(plan({...s,[flag]:true}).checkout,false)
 }
})
test('pending or mismatched events do not fund an order',()=>{
 const s={...cleared(),billing:'pending'};assert.equal(plan(s).funded,false)
 for(const diff of [{order:'other'},{environment:'live'},{matched:false},{invoice:'open'},{subscription:'trialing'}])assert.equal(payment(s,{...event,...diff}),s)
 const paid=payment(s,event);assert.equal(paid.billing,'paid');assert.equal(payment(paid,event),paid)
})
test('cancellation and late event preserve archive only',()=>{
 const s=payment(cleared(),{...event,status:'cancelled'})
 assert.equal(payment(s,event),s);assert.equal(plan(s).ready,false);assert.equal(plan(s).archivalAccess,plan(cleared()).archivalAccess)
})
import {build} from '../tools/enrollment/build.mjs'
import {Script} from 'node:vm'
test('offline dashboard bundles and parses without external requests',()=>{
 const html=build()
 assert.match(html,/connect-src 'none'/)
 assert.doesNotMatch(html,/\/\*RULES\*\/|<script[^>]*src=|fetch\(/)
 new Script(html.split('<script type="module">')[1].split('</script>')[0])
})
import {readFileSync} from 'node:fs'
test('offline build preserves the portal logo and current site typography and colors',()=>{
 const html=build()
 const asset=readFileSync(new URL('../public/assets/brand/clinical-sos-horizontal.jpg',import.meta.url))
 const css=readFileSync(new URL('../src/index.css',import.meta.url),'utf8')
 assert.ok(html.includes('data:image/jpeg;base64,'+asset.toString('base64')))
 for(const key of ['primary','secondary','sos-deep','lavender','ring','font-body','font-heading','radius']){
  const value=css.split('--'+key+':')[1].split(';')[0].trim()
  assert.ok(html.includes('--'+key+':'+value+';'))
  assert.ok(html.includes('var(--'+key+')'))
 }
 assert.doesNotMatch(html,/BRAND_LOGO|\/\*BRAND\*\/|#056b62|#102f3d/i)
})
