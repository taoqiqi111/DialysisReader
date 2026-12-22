import {evaluate,sequence,order} from './lab.mjs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import vm from 'node:vm'
const test=(value,range,flag='')=>evaluate({name:'测试',value,range,flag})
for(const value of ['1','2','1.55']) assert.equal(test(value,'1–2').abnormal,false)
for(const [value,range,flag] of [['3','1~2','↑'],['3','1–2'],['0','1-2'],['3','<3'],['0','>0'],['-4','-3--1'],['2','','L'],['4↑','1-2']]){
 assert.equal(test(value,range,flag).abnormal,true)
}
assert.equal(test('2','≤2').abnormal,false)
assert.equal(test('2','≥2').abnormal,false)
assert.match(test('2','1-3','H').label,/冲突/)
assert.match(test('5','1-3','↓').label,/冲突/)
for(const [v,r] of [['<1','1-3'],['阳性','阴性'],['',''],['5','4-1'],['5','1-4 mg']]){
 assert.equal(test(v,r).review,true)
}
const rows=Array.from({length:24},(_,i)=>({no:String(i+1),name:'测试'+i,range:'1-3',value:i===19?'4.00':'2.00',unit:'U',flag:i===19?'↑':''}))
assert.deepEqual(sequence(rows,'24'),[])
assert.deepEqual(sequence(rows.slice(0,3),'3'),[])
assert.match(sequence([rows[0],rows[0],rows[2]],'3').join(),/重复.*缺少序号 2/)
assert.ok(sequence(rows.slice(0,-1),'24').length)
assert.deepEqual([...rows].reverse().sort(order),rows)
const model=createServer(async(req,res)=>{
 let raw=''
 for await(const piece of req)raw+=piece
 assert.equal(JSON.parse(raw).images.length,1)
 res.end(JSON.stringify({response:JSON.stringify({total:'24',rows:[...rows].reverse()})}))
})
model.listen(11434,'127.0.0.1')
await once(model,'listening')
const child=spawn(process.execPath,['server.mjs'])
try{
 await once(child.stdout,'data')
 const origin='http://127.0.0.1:8765'
 const page=await fetch(origin+'/lab')
 assert.match(page.headers.get('content-security-policy'),/script-src 'self'/)
 assert.equal((await fetch(origin+'/lab.mjs')).status,200)
 const script=(await page.text()).split('<script type="module">')[1].split('</script>')[0].replace(/import .* from .*\n/,'')
 const elements={}
 function element(){
   return {style:{},children:[],dataset:{},append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
   setAttribute(){},querySelector(){return this.children[2]},removeAttribute(){},value:''}
 }
 const document={getElementById:id=>elements[id]??=element(),createElement:element,querySelector:element,querySelectorAll:()=>[]}
 const env=vm.createContext({document,evaluate,order,sequence,fetch:(path,opts)=>fetch(origin+path,{...opts,headers:{...opts.headers,origin}})})
 vm.runInContext(await (await fetch(origin+'/clinical.js')).text(),env)
 vm.runInContext(script,env)
 vm.runInContext("photo={}; $('preview').src='data:image/jpeg;base64,/9j/'",env)
 await elements.read.onclick()
 assert.equal(elements.list.children.length,24)
 assert.equal(elements.list.children[19].children[2].className,'bad')
 assert.equal(elements.list.children[0].children[2].className,'')
 assert.equal(elements.save.disabled,true)
 elements.checked.checked=true;elements.checked.onchange()
 assert.equal(elements.save.disabled,false)
 elements.total.value='25';elements.total.oninput()
 assert.equal(elements.save.disabled,true)
 console.log('PASS: sequence, flags, range checks, API, simulated UI and export gate')
}finally{child.kill();model.close()}
