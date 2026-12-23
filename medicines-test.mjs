import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {evaluate} from './lab.mjs'
import {spawnSync} from 'node:child_process'
const base='android/src/main/assets/'
const read=p=>readFileSync(p,'utf8')
function element(tag){
  return {tag,children:[],style:{},value:'',append(child){this.children.push(child)},
    setAttribute(k,v){this[k]=v},replaceChildren(){this.children=[]}}
}
const ctx=vm.createContext({document:{createElement:element}})
const scripts=['clinical','labdata/catalog','labdata/converter','labdata/extra','labdata/medlist','labdata/medicines']
for(const s of scripts)vm.runInContext(read(base+s+'.js'),ctx)
const {m,l}=vm.runInContext('({m:Medicines,l:LabNotes})',ctx)
assert.equal(m.all.length,127)
assert.equal(m.groups.length,14)
for(const key of ['name','en'])assert.equal(new Set(m.all.map(d=>d[key])).size,127)
for(const d of m.all){
  assert.ok(m.topics[d.group.topic]&&d.form&&d.note&&d.en&&d.name)
  assert.ok(m.search(d.name).includes(d),d.name)
  assert.ok(m.search(d.en.toUpperCase()).includes(d),d.en)
  for(const code of d.labs)assert.ok(l.entries.some(e=>e.code===code)&&m.guidance[code])
}
for(const [q,name] of [['铁蛋白','蔗糖铁'],['血磷','碳酸司维拉姆'],['iPTH','西那卡塞'],['K','环硅酸锆钠'],['络活喜','氨氯地平'],['VANCOMYCIN','万古霉素'],['葡萄糖','葡萄糖']]){
  assert.ok(m.search(q).some(d=>d.name===name),q)
}
assert.equal(m.search('欧唐静').length,0)
assert.equal(m.search('氨氯地平','磷结合剂').length,0)
assert.equal(m.search('K').length,m.byLab.get('K').length)
assert.equal(m.search('葡萄糖')[0].name,'葡萄糖')
const open=el=>{el.open=true;el.ontoggle()}
const text=el=>[el.textContent,...el.children.map(text)].join(' ')
const root=element('details')
m.mount(root);open(root)
const [input,select]=root.children[2].children
input.value='络活喜';input.oninput()
assert.match(text(root),/氨氯地平/)
select.value='磷结合剂';select.onchange()
assert.match(text(root),/未找到/)
const panel=element('details')
function show(name,value,unit,range,flag=''){
  const row=Object.freeze({name,value,unit,range,flag}),state=l.assess(row,evaluate)
  l.explain(panel,row,state)
  return panel.children.find(el=>el.children[0]?.textContent?.startsWith('相关用药核对'))
}
const tests={HGB:'g/L',HCT:'%',MCV:'fL',FER:'ng/mL',TSAT:'%',FE:'μmol/L',IP:'mmol/L',CA:'mmol/L',PTH:'pg/mL',K:'mmol/L',NA:'mmol/L',MG:'mmol/L',GLU:'mmol/L',CO2:'mmol/L',PLT:'10^9/L',CK:'U/L',ALT:'U/L'}
assert.equal(Object.keys(tests).length,m.byLab.size)
for(const [code,unit] of Object.entries(tests)){
  for(const v of ['0','2','4']){
    const expected=v==='0'?!['ALT','CK'].includes(code):v==='4'&&code!=='PLT'
    assert.equal(!!show(code,v,unit,'1-3'),expected,code+v)
  }
  assert.ok(!show(code,'4','', '1-3','↑'))
  assert.ok(!show(code,'4',unit,'1-3','↓'))
  assert.ok(!show(code,'4',unit,'','↑'))
}
for(const [code,unit] of [['PCT','%'],['尿钾','mmol/L'],['血钾','g/L'],['铁蛋白','mmol/L'],['PTH','U/L'],['血磷','%']])assert.ok(!show(code,'4',unit,'1-3'))
const box=show('血钾','6.0','mmol/L','3.5-5.3')
open(box)
assert.match(text(box),/环硅酸锆钠/)
assert.match(text(box),/缬沙坦/)
assert.ok(!show('血钾','4.0','mmol/L','3.5-5.3'))
assert.doesNotMatch(text(panel),/相关用药核对|环硅酸锆钠/)
for(const path of [base+'reader.html','lab.html']){
  const html=read(path)
  assert.ok(html.includes('Medicines.mount('))
  assert.ok(scripts.every(s=>html.includes(s+'.js"')))
}
// Run the exact Android SQL against the same packaged rows using Python's SQLite.
const java=read('android/src/main/java/cn/dialysis/reader/MedicineIndex.java')
const sql=[...java.matchAll(/"(CREATE TABLE drug[^"]+|INSERT INTO drug[^"]+|SELECT name FROM drug[^"]+)"/g)].map(x=>x[1])
const run=spawnSync('python3',['-c',`
import json,sqlite3,sys,unicodedata,re
create,insert,search=json.load(sys.stdin)
conn=sqlite3.connect(':memory:')
conn.execute(create)
for line in open('android/src/main/assets/labdata/medlist.js'):
    if line.startswith('#'): group=line[1:].split('|')[0]
    elif line.count('|')==5:
        name,en,aliases,*_=line.split('|')
        key=re.sub(r'[\\s-]','',unicodedata.normalize('NFKC','|'.join([name,en,aliases,group])).lower())
        conn.execute(insert,(name,key))
assert conn.execute('select count(*) from drug').fetchone()==(127,)
print(json.dumps({q:[r[0] for r in conn.execute(search,(q,))] for q in ['络活喜','ironsucrose','磷结合剂','%']}))
`],{input:JSON.stringify(sql),encoding:'utf8'})
assert.equal(run.status,0,run.stderr)
const results=JSON.parse(run.stdout)
ctx.Device={medicineNames:q=>JSON.stringify(results[q]??null)}
for(const q of Object.keys(results))assert.deepEqual(Array.from(m.search(q),d=>d.name).sort(),results[q].sort())
ctx.Device.medicineNames=()=>{throw Error('unavailable')}
assert.equal(m.search('络活喜')[0].name,'氨氯地平')
console.log('PASS 127 medicine entries, 14 groups, 17 lab links, UI, SQLite and local fallback')
for(const d of m.all){
  const el=element('div')
  m.card(el,d);open(el.children[0])
  const link=el.children[0].children.find(n=>n.tag==='a')
  assert.equal(link.href,'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query='+encodeURIComponent(d.en))
  assert.match(d.en,/^[A-Za-z0-9 -]{1,100}$/)
  assert.equal(link.rel,'noopener noreferrer')
}
console.log('PASS DailyMed links for all 127 entries')
