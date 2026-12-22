import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const assets='android/src/main/assets/'
const rules=fs.readFileSync('lab.mjs','utf8').replaceAll('export ','')
const layout=fs.readFileSync(assets+'layout.js','utf8')
const reader=fs.readFileSync(assets+'reader.js','utf8')
const {groupBands,layouts,followBoxes,evaluate,sequence}=vm.runInNewContext(rules+layout+';({groupBands,layouts,followBoxes,evaluate,sequence})')
const fake=(count,offset)=>groupBands(['测试','4.0','U/L','1-3'].map((word,k)=>Array.from({length:count},(_,i)=>[word,0,i*30+k,17])),false,offset)
const joined=fake(23,0).concat(fake(19,23))
assert.equal(joined.length,42)
assert.equal(joined[23].no,'24')
assert.equal(sequence(joined,42).length,0)
assert.equal(evaluate(joined[1]).abnormal,true)
assert.equal(sequence(joined.slice(1),42).length>0,true)
const one=groupBands([[['1项目',0,10,18]],[['2.0↓',0,10,16]],[],[['3-5%',0,10,16]]],true,0)[0]
assert.equal(one.unit,'%')
assert.equal(one.no,'1')
assert.equal(evaluate(one).label,'↓ 偏低')
assert.equal(followBoxes(layouts.follow.box,layouts.follow.header).length,11)
function element(){return {style:{},children:[],add(o){if(!this.value)this.value=o.value},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]}}}
const nodes={}
const context=vm.createContext({document:{getElementById:k=>nodes[k]??=element(),createElement:element},Option:class{constructor(t,v){this.value=v}}})
vm.runInContext(fs.readFileSync(assets+'clinical.js','utf8'),context)
vm.runInContext(rules+'\n'+layout+'\n'+reader,context)
for(const key of Object.keys(layouts)){
 nodes.mode.value=key;nodes.mode.onchange()
 assert.ok(vm.runInContext('boxes().every(([x,y,r,b])=>x<=r && y<b && x>=0 && r<=100 && b<=100)',context))
}
console.log('PASS Android layouts, unequal columns, missing rows, reference flags, review UI')
const prompts=JSON.parse(fs.readFileSync(assets+'prompts.json','utf8'))
assert.equal(Object.keys(prompts.fields).length,12)
assert.equal(prompts.fields['姓名'],undefined)
const sent=[],local=[]
Object.assign(context,{URL,confirm:()=>false,Device:{cloud:(...args)=>sent.push(args),rapidRead:(...args)=>local.push(args)}})
vm.runInContext(fs.readFileSync(assets+'review.js','utf8'),context)
nodes.sample.toDataURL=()=> 'data:image/jpeg;base64,ONLY_REDACTED_CROP'
for(const id of ['field','consent','notice','suggestion','panel','apply'])context.document.getElementById(id)
nodes.field.value='value'
nodes.model.value='demo';nodes.secret.value='dummy'
nodes.endpoint.value='https://example.invalid/v1/chat/completions'
const run=s=>vm.runInContext(s,context)
run("current={value:'before',name:'项目'};preset=layouts.upper;allowRemote=true;selection=true;startReview(false)")
assert.equal(local.length,1)
assert.equal(sent.length,0)
run("candidate(reviewId,'test')")
assert.equal(run('current.value'),'before')
nodes.consent.checked=true
run('startReview(true)')
assert.equal(sent.length,0)
context.confirm=()=>true
run('startReview(true)')
assert.equal(sent.length,0)
nodes.consent.checked=true
run('startReview(true)')
assert.equal(sent.length,1)
assert.equal(sent[0][4],'ONLY_REDACTED_CROP')
assert.equal(nodes.consent.checked,false)
run("candidate(reviewId,'after')")
assert.equal(run('current.value'),'before')
run('startReview(true)')
assert.equal(sent.length,1)
run('finishReview()')
assert.equal(nodes.secret.value,'')
console.log('PASS local retry, consent rejection, one-shot crop, no auto overwrite, clear key')
