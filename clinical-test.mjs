import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {evaluate} from './lab.mjs'
const lib=vm.runInNewContext(fs.readFileSync('android/src/main/assets/clinical.js','utf8')+';LabNotes')
const {entries,find,assess,refs}=lib
assert.deepEqual(Array.from(lib.groups,(_,i)=>entries.filter(e=>e.group===i).length),[24,42,6,12])
for(const e of entries){
  assert.equal(find(e.name),e,e.name)
  for(const k of e.ids)assert.match(refs[k][1],/^https?:\/\//)
  assert.ok(e.low&&e.high)
  assert.ok(lib.notes(e).length>=3)
}
const check=(name,value,unit,range,flag='')=>assess({name,value,unit,range,flag},evaluate)
assert.equal(check('钾','5.4','mmol/L','3.5--5.5').abnormal,false)
assert.equal(check('钾','5.4','mmol/L','3.5-5.3').abnormal,true)
assert.equal(check('钾','5.4','mmol/L','').review,true)
assert.equal(check('钾','5.4','mg/dL','3.5-5.3').review,true)
assert.equal(check('红细胞','4','10¹²/L','3.8-5.1').review,false)
assert.equal(check('血小板','350','×10⁹/L','125～350').abnormal,false)
assert.equal(check('血红蛋白','106','g/L','115-150','↑').review,true)
assert.equal(check('血红蛋白','106','','115-150').review,true)
assert.equal(check('UACR','30','mg/g','<30').abnormal,true)
assert.equal(check('UACR','30','mg/g','≤30').abnormal,false)
assert.equal(check('URR','50','%','65-100').review,true)
assert.equal(check('新项目','12','U/L','2-4').abnormal,true)
assert.equal(check('新项目','阴性','','阴性').review,true)
assert.equal(find('PCT'),null)
assert.equal(find('尿肌酐').code,'UCR')
assert.equal(find('尿尿酸').code,'U-UA')
assert.equal(find('血肌酐').code,'CREA')
assert.notEqual(find('淋巴细胞百分比'),find('淋巴细胞'))
console.log('PASS',entries.length,'entries,',entries.filter(e=>e.reference).length,'numeric reference notes')
