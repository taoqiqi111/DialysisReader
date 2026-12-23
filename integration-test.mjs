import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {evaluate} from './lab.mjs'
const scripts=['clinical','labdata/catalog','labdata/converter','labdata/extra']
const base='android/src/main/assets/'
const ctx=vm.createContext({window:{}})
for(const script of scripts)vm.runInContext(readFileSync(base+script+'.js','utf8'),ctx)
const {ExtraLabs:x,LabNotes:l,purpleLabs:p,healthLabs:h}=vm.runInContext('({ExtraLabs,LabNotes,purpleLabs,healthLabs})',ctx)
assert.deepEqual([p.length,h.length,h.flatMap(i=>i.ranges).length,h.flatMap(i=>i.units).length],[500,182,260,935])
assert.ok(p.every(i=>Array.isArray(i.elevated)&&Array.isArray(i.low)))
assert.equal(x.byCode.size,68)
for(const [code,m] of x.byCode){
  assert.equal(m.entry.code,code)
  if(m.key!=='-')assert.equal(m.h.key,m.key)
  if(m.slug)assert.equal(m.p.slug,m.slug)
}
assert.equal(l.find('PCT'),null)
assert.equal(l.find('尿肌酐').code,'UCR')
assert.equal(l.find('血肌酐').code,'CREA')
assert.equal(x.byCode.has('UCR'),false)
assert.equal(x.byCode.get('GLU').p,undefined)
assert.equal(x.byCode.get('CRP').p,undefined)
for(const [c,a,b,f] of x.pairs){
  const forward=x.convert(c,'12.3',a)
  assert.equal(forward.unit,b)
  assert.ok(Math.abs(forward.value/(12.3*f)-1)<0.001,c)
  assert.ok(Math.abs(x.convert(c,forward.value,b).value/12.3-1)<0.001,c)
  assert.equal(x.convert(c,'0',a).value,0)
}
assert.equal(x.convert('CREA','1','mg/dL').value.toFixed(1),'88.4')
assert.equal(x.convert('CREA','88.4','μmol/L').value.toFixed(2),'1.00')
for(const raw of ['','<1','1,2','-1','NaN','1e5','↑','9'.repeat(500)])assert.equal(x.convert('CREA',raw,'mg/dL'),null)
for(const [c,a] of [['UCR','mg/dL'],['BUN','mmol/L'],['IP','mg/dL'],['Lp(a)','mg/dL'],['ALB','mg/L'],['GLU','Mg/dL']])assert.equal(x.convert(c,'1',a),null)
const row=Object.freeze({name:'肌酐',value:'100',unit:'µmol/L',range:'40–110',flag:''})
assert.equal(l.assess(row,evaluate).abnormal,false)
assert.equal(l.assess({...row,range:'40–90'},evaluate).abnormal,true)
ctx.window.Health3Converter.convertConcentration=({value})=>({value})
assert.equal(x.convert('CREA','1','mg/dL'),null)
console.log('PASS offline data, 68 links, 16 bidirectional conversions and report isolation')
// Run the actual UI handlers against a minimal local DOM.
function el(tag){
  return {tag,style:{},children:[],value:'',append(child){this.children.push(child)},
    replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v}}
}
const all=node=>[node,...node.children.flatMap(all)]
const open=node=>{node.open=true;node.ontoggle()}
ctx.document={createElement:el}
vm.runInContext(readFileSync(base+'labdata/converter.js','utf8'),ctx)
const host=el('div')
ctx.clinicalIndex(host)
const [search,,calc,,results]=host.children
open(calc)
const [,select,input,out]=calc.children
assert.equal(select.children.length,32)
input.value='1';input.oninput()
assert.match(out.textContent,/88.4.*µmol\/L/)
select.value='1';select.onchange()
assert.equal(input.value,'')
search.value='血肌酐';search.oninput()
const folder=results.children[0]
open(folder)
assert.ok(folder.children.length>=3)
open(folder.children[1])
assert.ok(all(folder).some(n=>n.textContent==='↑ 升高可能相关因素'))
const detail=el('details')
l.explain(detail,row,{review:false})
open(detail.children.at(-1))
assert.ok(all(detail).some(n=>n.textContent?.includes('mg/dL（请核对原值）')))
for(const f of ['lab.html',base+'reader.html']){
  const html=readFileSync(f,'utf8')
  let prev=-1
  for(const script of scripts){
    const pos=html.indexOf(script+'.js"')
    assert.ok(pos>prev);prev=pos
  }
}
console.log('PASS search, details, calculator, Android and web script ordering')
