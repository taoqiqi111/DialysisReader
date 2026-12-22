// Run while the app is stopped. No model or patient data required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {createServer} from 'node:http'
const model=createServer(async(req,res)=>{
 let data=''
 for await(const part of req)data+=part
 const job=JSON.parse(data)
 assert.equal(job.images.length,2)
 res.end(JSON.stringify({response:JSON.stringify(Object.fromEntries(job.format.required.map((k,i)=>[k,String(i)])))}))
})
model.listen(11434,'127.0.0.1')
await import('./server.mjs')
const elements={},crops=[]
function element(){return {style:{},append(){},removeAttribute(){},clientWidth:800,getContext:()=>new Proxy({},{get:(_,key)=>(...args)=>{if(key==='drawImage')crops.push(args.slice(1,5))}}),toDataURL:()=> 'data:image/jpeg;base64,/9j/'}}
const document={getElementById:id=>elements[id]??=element(),createElement:element,querySelectorAll:()=>[]}
const origin='http://127.0.0.1:8765'
const html=readFileSync('index.html','utf8')
const env=vm.createContext({document,createImageBitmap:async()=>({width:1536,height:1078}),fetch:(url,opts)=>fetch(origin+url,{...opts,headers:{...opts.headers,origin}})})
vm.runInContext(html.split('<script>')[1].split('</script>')[0],env)
await elements.file.onchange({target:{files:[{}]}})
assert.equal(crops.length,9)
assert.deepEqual(crops[1].map(Math.round),[135,87,692,38])
assert.deepEqual(crops[2].map(Math.round),[344,122,221,38])
assert.equal(Math.round(crops[8][1]+crops[8][3]),385)
await elements.read.onclick()
assert.equal(vm.runInContext('inputs.map(e=>e.value).join(",")',env),'0,1,2,3,4,5,6,7,8,9,10')
assert.equal(elements.save.disabled,true)
elements.check.checked=true
elements.check.onchange()
assert.equal(elements.save.disabled,false)
elements.clear.onclick()
assert.equal(elements.save.disabled,true)
console.log('PASS')
process.exit(0)
