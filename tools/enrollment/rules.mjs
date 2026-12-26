// Pure rehearsal policy. Never use browser decisions as production authorization.
export const questions = [
 'Store or process identifiable records','Access a live screen or database',
 'Keep backups, even encrypted','Administer clinical systems or receive telemetry',
 'Receive clinical files, screenshots or logs','Review or reconstruct individual charts',
 'Use external AI, OCR or other clinical processors'
]
export const roles = ['Administrator','Nursing lead','Medical director','Pharmacy','Health information management','IT','Privacy']
export const names = [
 'Master software license','End user license','Customer data responsibility','No-PHI support','Acceptable use',
 'Security responsibility matrix','Software maintenance','Clinical verification','Liability and indemnification','Vulnerability disclosure',
 'Business associate assessment','Site and service order','Payment authorization','Renewal and cancellation','Credits and refunds',
 'Commercial privacy notice','Authority certification','Electronic delivery','Implementation checklist','Retention and closure',
 'Site release','Service levels','Professional services','Statement of work','Conditional BAA checklist'
]
export const pages=[2,5,6,7,8,9,10,11,13,15,16,18,19,19,19,20,20,20,21,20,21,22,23,23,23]
export const owners=['Signer','Local user','IT + privacy','Support','Local user','IT + security','Service lead','Clinical lead','Signer','Security','Privacy counsel','Signer','Billing','Billing','Finance','Privacy','Procurement','Signer','IT','Records','Facility leads','Service lead','Counsel','Sponsor','Privacy counsel']
export const tests = [
 ['Intake boundaries','Identity conflicts','Stale imports','Changed orders','Offline failover','Incomplete batch','Print failure','Isolation','Event replay','Paper fallback','Network isolation','Vendor outage','Support privacy','Key recovery','Update rollback','Readable export'],
 ['Tenant scope','Signing authority','Privacy exception','Order revision','Manual assent','Price integrity','Delayed payment','Duplicate events','Retry recovery','Billing disputes','Cancellation','Account isolation','Offline expiry','Support rejection','Site approval','Rollback']
]
export const controls = {
 corporate:'Seller, IP rights, insurance and operating agreement verified',
 founder:'Separate founder authorization recorded',
 independent:'Independent procurement and conflict review complete',
 authority:'Signer and billing authority verified',
 privacy:'Privacy reviewer verified actual data flows and controls',
 terms:'Pricing, remedies and staffed coverage approved',
 signed:'Correct order, exhibits and acceptance evidence verified',
 recurring:'Separate recurring authorization confirmed',
 implementation:'Source rights, training, fallback and restoration documented',
 safe:'No open safety or privacy blocker'
}
export const initial=()=>({phase:'C',consult:false,auto:false,related:false,answers:Array(7).fill('unknown'),checks:[],signoffs:[],passed:[],billing:'unpaid',revision:1})
export function plan(s){
 if(!['A','B','C'].includes(s.phase)||!Array.isArray(s.answers)||s.answers.length!==7)throw Error('Invalid scope')
 const software=s.phase!=='A',clinical=s.phase==='C'
 const risky=questions.some((_,i)=>s.answers[i]!=='no')
 const ids=[4,5,10,11,12,13,14,15,16,17,18,20,22]
 if(software)ids.push(1,2,3,6,7,8,9,19)
 if(clinical)ids.push(21)
 if(s.consult||!software)ids.push(23,24)
 if(risky)ids.push(25)
 const docs=ids.sort((a,b)=>a-b).map(id=>({id,name:names[id-1],owner:owners[id-1],page:pages[id-1],
 action:({2:'Local acknowledgment',4:'Attach policy',5:'Acknowledge',6:'Sign matrix',8:'Clinical review',9:'Sign schedule',10:'Publication review',11:'Internal decision',13:s.auto?'Recurring consent':'Single term',16:'Notice',18:'Choose delivery',19:'Local checklist',20:'Notice',21:'Seven approvals',25:'Review only'})[id]||'Order package'}))
 const gates=['corporate','founder',...(s.related?['independent']:[]),'authority','privacy','terms','signed',...(s.auto?['recurring']:[])]
 const tasks=[]
 const add=(owner,title)=>tasks.push({owner,title})
 if(risky)add('Privacy counsel','Resolve yes or unknown answers. PHI services are outside this rehearsal.')
 for(const key of gates)if(!s.checks.includes(key))add(({corporate:'Management',founder:'Founder',independent:'Procurement',authority:'Procurement',privacy:'Privacy counsel',terms:'Finance',signed:'Signer',recurring:'Billing'})[key],controls[key])
 const checkout=tasks.length===0
 if(s.billing!=='paid')add('Billing',({pending:'Wait for verified settlement. A checkout return is insufficient.',cancelled:'Subscription ended. Review a new order before reactivation.',disputed:'Resolve the payment dispute.',unpaid:'Confirm payment against the signed order.'})[s.billing]||'Verify payment')
 const funded=tasks.length===0
 const needed=tests.flatMap((suite,k)=>suite.map((_,i)=>k*16+i).filter(id=>id>=16||clinical||(software&&[0,4,6,10,11,12,14].includes(id))||id===0))
 const missing=needed.filter(id=>!s.passed.includes(id))
 if(missing.length)add('Validation',missing.length+' required rehearsal checks remain')
 if(software&&!s.checks.includes('implementation'))add('Facility IT',controls.implementation)
 if(!s.checks.includes('safe'))add('Safety lead',controls.safe)
 if(clinical)for(const role of roles)if(!s.signoffs.includes(role))add(role,'Review the site release record')
 return {docs,tasks,needed,missing,gates,checkout,funded,ready:!tasks.length,archivalAccess:'Preserve authorized local viewing, printing, recovery and export.'}
}
// Each event targets a single fictional order revision. Never reuse evidence after scope changes.
export function change(s,key,value){
 const next={...s,[key]:value}
 if(['phase','auto','consult','related','answers'].includes(key)){
  next.revision=s.revision+1
  next.checks=s.checks.filter(k=>['corporate','founder'].includes(k))
  next.signoffs=[];next.passed=[];next.billing='unpaid'
 }
 return next
}
export function payment(s,event){
 if(event.revision!==s.revision||event.environment!=='fixture'||event.order!=='DEMO-01'||!plan(s).checkout)return s
 const allowed={unpaid:['pending'],pending:['paid','disputed','cancelled'],paid:['disputed','cancelled'],disputed:['cancelled','paid'],cancelled:[]}
 if(!allowed[s.billing]?.includes(event.status))return s
 if(event.status==='paid'&&!(event.matched===true&&event.invoice==='paid'&&event.subscription==='active'))return s
 return {...s,billing:event.status}
}
