import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import {evaluate,sequence} from '../lab.mjs'
import {recognize} from './worker.mjs'
import {layouts,providers,fields,parseVision,validRequest} from './vision.mjs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const notes=runInNewContext(read('../android/src/main/assets/clinical.js')+';LabNotes')
const jpeg='data:image/jpeg;base64,/9j/AAAA'
const input={kind:'lab',images:[jpeg],key:'mock-key',model:'mock/vision',provider:'router'}
const make=(value,headers={'X-Reader-Action':'confirmed'})=>new Request('https://test.invalid/api/recognize',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(value)})
const reply=data=>({choices:[{message:{content:JSON.stringify(data)},finish_reason:'stop'}]})
const rows=Array.from({length:24},(_,i)=>({no:String(i+1),name:'项目'+(i+1),value:'3.00',unit:'g/L',range:'1-4',flag:''}))
rows[19]={no:'20',name:'血小板',value:'377',unit:'10^9/L',range:'125-350',flag:'↑'}
const single={reports:[{total:'24',rows:[...rows].reverse()}]}
const out=parseVision('lab',reply(single)).reports[0]
assert.deepEqual(out.rows,rows)
assert.equal(notes.assess(out.rows[19],evaluate).abnormal,true)
assert.deepEqual(sequence(out.rows,out.total),[])
assert.match(sequence(out.rows.slice(1),out.total).join(' '),/缺少序号 1/)
const stacked={reports:[{total:'',rows:Array.from({length:42},(_,i)=>({name:'生化'+i,value:'0.70'}))},{total:'6',rows:rows.slice(0,6)}]}
const parsed=parseVision('stack',reply(stacked))
assert.deepEqual(parsed.reports.map(r=>[r.indexed,r.rows.length]),[[false,42],[true,6]])
assert.equal(parsed.reports[0].rows[23].name,'生化23')
assert.throws(()=>parseVision('stack',reply(single)))
assert.throws(()=>parseVision('lab',reply(stacked)))
assert.throws(()=>parseVision('lab',{choices:[{...reply(single).choices[0],finish_reason:'length'}]}))
const follow={'性别':'男','年龄':'35','首次透析时间':'2025.1.1','日期':'2026.1.1','抗凝剂':'看不清','干体重（kg）':'60.30',extra:'ignore'}
const fixed=parseVision('follow',reply(follow)).record
assert.deepEqual(Object.keys(fixed),fields)
assert.equal(fixed['姓名'],'')
assert.equal(fixed['干体重（kg）'],'60.30')
assert.throws(()=>parseVision('follow',reply({'姓名':'X'})))
assert.equal((await recognize(make(input,{}))).status,403)
for(const x of [{key:''},{provider:'constructor'},{provider:'https://example.org'},{kind:'stack'},{images:['https://example.org']},{model:'xx\nxx'},{images:[jpeg,jpeg]}]){
  assert.equal(validRequest({...input,...x}),false)
}
for(const [provider,config] of Object.entries(providers)){
 for(const [kind,data] of Object.entries({lab:single,stack:stacked,follow})){
  const images=layouts[kind].map(()=>jpeg)
  const res=await recognize(make({...input,provider,kind,images,model:config.models[0],patient:'must-not-leak',prompt:'must-not-leak'}),async(url,opts)=>{
    assert.equal(opts.headers.Authorization,'Bearer mock-key')
    assert.equal(url,config.url)
    assert.equal(opts.redirect,'error')
    assert.doesNotMatch(opts.body,/must-not-leak|mock-key/)
    const payload=JSON.parse(opts.body)
    assert.deepEqual(payload.messages[0].content.slice(1).map(x=>x.image_url.url),images)
    assert.equal(payload.model,config.models[0])
    return Response.json(reply(data))
  })
  assert.equal(res.status,200)
  assert.equal(res.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(await res.json(),parseVision(kind,reply(data)))
 }
}
for(const status of [401,403,429,500,200]){
  const res=await recognize(make(input),async()=>new Response(input.key,{status}))
  assert.equal(res.status,502)
  assert.ok(!(await res.text()).includes(input.key))
}
const temp=mkdtempSync(tmpdir()+'/dialysis-')
try{
 execFileSync(process.execPath,[fileURLToPath(new URL('./build.mjs',import.meta.url)),'--worker',temp])
 const bundle=readFileSync(temp+'/index.js','utf8')
 const site=(await import('data:text/javascript;base64,'+Buffer.from(bundle).toString('base64'))).default
 for(const path of ['','app.js','scan.js','vision.mjs','style.css','clinical.js','lab.mjs','medicines.js','medlist.js']){
   const r=await site.fetch(new Request('https://test.invalid/'+path))
   assert.equal(r.status,200,path)
   assert.ok((await r.text()).length>100)
 }
 assert.equal((await site.fetch(make({...input,key:''}))).status,400)
 assert.equal((await site.fetch(new Request('https://test.invalid/api/recognize'))).status,403)
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('PASS bundled worker routes, locked providers, redaction boundary, model errors, follow-up 11 fields, 24 and 42+6 row fixtures')
