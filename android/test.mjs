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

// Exercise the Android whole-sheet bridge independently of the single-cell retry path.
const calls=[],seen=[]
Object.assign(context,{setTimeout,clearTimeout})
const boxContext={drawImage(){},strokeRect(){},fillRect(){this.masked=true}}
const domNode=()=>({...element(),scrollIntoView(){},setPointerCapture(){},
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
  getContext:()=>boxContext,toDataURL:()=> 'data:image/jpeg;base64,/9j/'+(boxContext.masked?'MASKED':'TEST')})
context.document.createElement=domNode
context.document.querySelectorAll=()=>[]
for(const id of ['preview','sheet','sheetDraft','sheetCrops','status','rows','ok','total','save','msg','number','controls','numberLine','labExtras'])nodes[id]=domNode()
context.Device.readSheet=(...args)=>calls.push(args)
context.Device.scan=(data,id)=>{seen.push(data);queueMicrotask(()=>context.receive(id,[['本机',0,0,0]]))}
vm.runInContext(fs.readFileSync(assets+'sheet.js','utf8'),context)
const openMode=key=>{
  nodes.mode.value=key
  run('photo={width:1536,height:1078};change()')
  nodes.openSheet.onclick()
}
const approve=()=>{
  nodes.sheetKey.value='fake-key'
  nodes.sheetConsent.checked=true
  nodes.sheetConsent.onchange()
}
const send=()=>{approve();nodes.sheetSend.onclick()}
const replyForm=data=>context.sheetReply(calls.at(-1)[5],JSON.stringify(data))
const choose=i=>nodes.sheetDraft.children[i].children.find(x=>x.className==='primary').onclick()
const row=(no,value='5.6')=>({no,name:'血钾',value,unit:'mmol/L',range:'3.5-5.3',flag:''})
const doc={reports:[{total:'2',rows:[row('2'),row('1','4.0')]}]}
assert.deepEqual(Object.keys(prompts.sheets),['follow','demo','lab','pair'])
openMode('cbc')
nodes.sheetSend.onclick()
assert.equal(calls.length,0)
context.confirm=()=>false;send()
assert.equal(calls.length,0)
assert.equal(nodes.sheetConsent.checked,false)
context.confirm=()=>true
nodes.sheetService.value='3';nodes.sheetService.onchange()
nodes.sheetUrl.value='http://example.invalid/v1/chat/completions'
nodes.sheetModel.value='my-vision'
send();assert.equal(calls.length,0)
nodes.sheetUrl.value='https://example.invalid/v1/chat/completions'
approve()
const canvas=nodes.sheetCrops.children[1]
canvas.onpointerdown({isPrimary:true,clientX:1,clientY:1})
canvas.onpointerup({clientX:40,clientY:40})
nodes.sheetSend.onclick();assert.equal(calls.length,0)
send()
assert.equal(calls.length,1)
assert.equal(calls[0][3],'lab')
assert.deepEqual(JSON.parse(calls[0][4]),['data:image/jpeg;base64,/9j/MASKED'])
assert.equal(nodes.sheetKey.value,'')
replyForm(doc)
assert.equal(run('rows.length'),0)
await choose(0)
assert.equal(run('rows[0].no'),'1')
assert.equal(run('judgeRow(rows[1]).abnormal'),true)
assert.equal(nodes.save.disabled,true)
nodes.openSheet.onclick();send();replyForm({reports:[]})
assert.equal(run('rows[1].value'),'5.6')
send();nodes.closeSheet.onclick();replyForm(doc)
assert.equal(nodes.sheetDraft.children.length,0)
openMode('upper')
nodes.bothSheets.checked=true;nodes.bothSheets.onchange()
send()
assert.equal(calls.at(-1)[3],'pair')
assert.equal(JSON.parse(calls.at(-1)[4]).length,2)
replyForm({reports:[{rows:Array.from({length:42},()=>row(''))},{total:'6',rows:Array.from({length:6},(_,i)=>row(String(i+1)))}]})
await choose(0)
assert.equal(run('rows[41].no'),'42')
nodes.returnSheet.onclick()
await choose(1)
assert.equal(run('mode'),'lower')
assert.equal(run('rows.length'),6)
openMode('follow')
send()
assert.equal(calls.at(-1)[3],'follow')
assert.equal(JSON.parse(calls.at(-1)[4]).length,1)
replyForm({姓名:'忽略此项',日期:'2026.1.2','干体重（kg）':'61.50'})
await choose(0)
assert.equal(seen.length,4)
assert.equal(run('rows[0].value'),'本机')
assert.equal(run('rows[10].value'),'61.50')
openMode('follow')
nodes.demoHead.checked=true;nodes.demoHead.onchange();send()
assert.equal(calls.at(-1)[3],'demo')
assert.equal(JSON.parse(calls.at(-1)[4]).length,2)
replyForm({姓名:'示例',日期:'2026.1.2'})
await choose(0)
assert.equal(run('rows[0].value'),'示例')
assert.equal(seen.length,4)
console.log('PASS Android cloud sheets, masking, consent, stale replies, separate 42+6 results, local and virtual headers')
