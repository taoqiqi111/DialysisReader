import {initScan} from './scan.js'
import {evaluate,sequence} from './lab.mjs'
const $=id=>document.getElementById(id)
function put(parent,tag,text,cls){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  parent.append(el)
  return el
}
function tab(active){
  for(const [button,section] of [['scan','scanner'],['drugs','book'],['labs','check']]){
    $(button).setAttribute('aria-pressed',String(button===active))
    $(section).hidden=button!==active
  }
  window.scrollTo(0,0)
}
for(const k of ['scan','drugs','labs'])$(k).onclick=()=>tab(k)
for(const g of Medicines.groups)put($('category'),'option',g.title).value=g.title
for(const q of ['血红蛋白','铁蛋白','血磷','血钙','血钾','PTH','血糖']){
  const btn=put($('topics'),'button',q)
  btn.onclick=()=>{$('q').value=$('q').value===q?'':q;$('category').value='';show()}
}
function show(){
  const q=$('q').value,category=$('category').value
  const hits=Medicines.search(q,category)
  $('reset').hidden=!q&&!category
  for(const b of $('topics').children)b.setAttribute('aria-pressed',String(b.textContent===q))
  $('items').replaceChildren()
  const groups=Medicines.groups.filter(g=>hits.some(d=>d.group===g))
  $('count').textContent=hits.length+' 种药品 · '+groups.length+' 个分类'
  if(!hits.length)put($('items'),'p','没有匹配项，请更换关键词或取消分类。','help')
  for(const g of groups){
    const box=put($('items'),'div','','group')
    put(box,'h3',g.title)
    for(const d of hits.filter(d=>d.group===g))Medicines.card(box,d)
  }
}
$('q').oninput=$('category').onchange=show
$('reset').onclick=()=>{$('q').value='';$('category').value='';show()}
const fields={name:'项目',value:'结果',unit:'单位',range:'原单区间',flag:'原标记'}
const empty=()=>({name:'',value:'',unit:'',range:'',flag:''})
let rows=[empty()],report=null
const assess=row=>LabNotes.assess(row,evaluate)
function stats(){
  $('numbers').textContent=report?.indexed?sequence(rows,report.total).join(' · '):
    report?'原单无序号，请对照原图逐行核实总数。':''
  const states=rows.filter(r=>Object.values(r).some(Boolean)).map(assess)
  $('stats').textContent=states.length+' 项 · '+states.filter(s=>s.abnormal).length+' 异常 · '+states.filter(s=>s.review).length+' 待核对'
}
function render(){
  $('rows').replaceChildren()
  rows.forEach((row,i)=>{
    const box=put($('rows'),'article'),head=put(box,'div','','rowhead')
    const tag=put(head,'strong')
    put(head,'button','删除','link').onclick=()=>{rows.splice(i,1);render()}
    const grid=put(box,'div','','grid')
    const notes=document.createElement('details')
    function update(){
      const s=assess(row)
      const blank=!Object.values(row).some(Boolean)
      tag.textContent='项目 '+(i+1)+'　'+(blank?'':s.label)
      tag.className=blank?'':s.abnormal?'bad':s.review?'review':''
      grid.children[report?.indexed?2:1].className=s.abnormal?'bad':''
      notes.hidden=blank
      LabNotes.explain(notes,row,s)
    }
    const current=report?.indexed?{no:'原序号',...fields}:fields
    if(report?.indexed)grid.classList.add('numbered')
    for(const [key,name] of Object.entries(current)){
      const input=put(put(grid,'label',name),'input')
      input.value=row[key]??'';input.maxLength=100;input.autocomplete='off'
      input.oninput=()=>{row[key]=input.value;update();stats()}
    }
    box.append(notes);update()
  })
  stats()
}
function replace(data,source=null){
  if(rows.some(r=>Object.values(r).some(Boolean))&&!confirm('替换本页已有的化验结果？'))return
  report=source;rows=data;$('error').textContent='';render();return true
}
$('add').onclick=()=>{
  if(rows.length>=300){$('error').textContent='每次最多核对 300 项。';return}
  rows.push(empty());render();$('rows').lastElementChild.querySelector('input').focus()
}
$('clear').onclick=()=>replace([empty()])
$('sample').onclick=()=>replace([
 {name:'血磷',value:'2.1',unit:'mmol/L',range:'0.85-1.51',flag:'↑'},
 {name:'血红蛋白',value:'103',unit:'g/L',range:'115-150',flag:'↓'},
 {name:'血钾',value:'4.5',unit:'mmol/L',range:'3.5-5.5',flag:''}
])
$('upload').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0];$('file').value=''
  if(!file)return
  try{
    if(file.size>1000000)throw Error()
    const data=JSON.parse(await file.text())
    if(!Array.isArray(data?.rows)||!data.rows.length||data.rows.length>300)throw Error()
    replace(data.rows.map(r=>{
      if(!r||typeof r.name!=='string'||!('value' in r)||!('range' in r)||!('unit' in r))throw Error()
      const clean=empty()
      for(const key in fields){
        const v=r[key]??''
        if(!['string','number'].includes(typeof v)||String(v).length>100)throw Error()
        clean[key]=String(v)
      }
      return clean
    }))
  }catch{$('error').textContent='无法导入。请使用化验单 JSON，最多 300 项、1 MB。'}
}
initScan(data=>{
  if(replace(data.rows.map(row=>({...row})),data))tab('labs')
})
show();render()
