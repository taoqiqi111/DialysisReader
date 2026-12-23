import './test_layout.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const env={window:{},performance,TextEncoder,TextDecoder,atob,localStorage:{getItem:()=>null}}
for(const file of ['trace','knowledge']) {
  runInNewContext(readFileSync(new URL('./assets/'+file+'.js',import.meta.url),'utf8'),env)
}
const kb=env.window.DialysisKB
const hb=(value,unit='g/L',name='Hb')=>({value,unit,name})
const note=(...rows)=>kb.evaluate(rows).notes.join('\n')
assert.match(note(hb(50)),/紧急提示/)
assert.equal(note(hb(50)),note(hb('5','g/dL','血红蛋白')))
assert.doesNotMatch(note(hb(50),{name:'TSAT',value:12},{name:'铁蛋白',value:60}),/未找到有效/)
assert.match(note(hb(60)),/紧急提示/)
assert.doesNotMatch(note(hb(61)),/紧急提示/)
assert.match(note(hb(99)),/网织红细胞/)
assert.equal(note(hb(100)),'')
assert.equal(note(hb(50,'g/L','平均红细胞血红蛋白浓度')),'')
assert.match(note(hb(50,'mmol/L')),/单位不明确/)
assert.match(note(hb('<50')),/单位不明确/)
assert.match(note(hb(50),hb(110)),/多条/)
assert.throws(()=>kb.read('{}'))
if(process.argv[2]){
  const raw=readFileSync(process.argv[2],'utf8')
  const p=kb.read(raw)
  assert.throws(()=>kb.read(JSON.stringify({...p,sha256:'x'})))
  env.window.privateKnowledgeBase64=Buffer.from(raw).toString('base64')
  runInNewContext(readFileSync(new URL('./assets/knowledge.js',import.meta.url),'utf8'),env)
  assert.match(env.window.DialysisKB.evaluate([hb(50)]).notes.join(''),/个人资料/)
}
console.log('PASS Hb, conversion, threshold, duplicate, invalid input and pack checks')
