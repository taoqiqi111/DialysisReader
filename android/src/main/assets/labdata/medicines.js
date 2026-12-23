// Read-only educational formulary. No network, patient storage or prescribing.
const Medicines=(()=>{
 const topics={
   anemia:['KDIGO 2026 · CKD 贫血','https://kdigo.org/wp-content/uploads/2026/03/KDIGO-2026-Anemia-Guideline-Key-Takeaways-for-HCPs.pdf'],
   bone:['KDIGO · CKD 矿物质与骨代谢','https://kdigo.org/wp-content/uploads/2023/05/KDIGO-CKD-MBD-Quick-Reference-Guide-June-2022-Updated.pdf'],
   potassium:['UK Kidney Association · 高钾血症','https://guidelines.ukkidney.org/hyperkalaemia/'],
   hd:['国家卫健委 · 血液净化标准操作规程（2021 版）','https://www.nhc.gov.cn/wjw/c100175/202111/0f854f7e65cf49bebd930a0f95c8efad/files/1645425894461_83578.pdf'],
   diabetes:['KDIGO 2022 · 糖尿病与慢性肾脏病','https://kdigo.org/wp-content/uploads/2022/10/KDIGO-2022-Clinical-Practice-Guideline-for-Diabetes-Management-in-CKD.pdf'],
   safe:['美国国家肾脏基金会 · 慢性肾脏病用药安全','https://www.kidney.org/kidney-topics/safe-medicine-use-chronic-kidney-disease'],
   pain:['美国国家肾脏基金会 · 肾病与镇痛药','https://www.kidney.org/kidney-topics/pain-medicines-and-kidney-disease'],
   infection:['UCSF · 抗感染药物资料','https://idmp.ucsf.edu/']
 }
 const labels={
   '重组人促红素α':'1f2d0b28-9cc5-4523-80b8-637fdaf3f7a5','蔗糖铁':'626dc9e5-c6b4-4f9c-9bf4-774fd3ae619a',
   '碳酸司维拉姆':'4c927d50-34a6-499b-b1c2-924d4eb73987','西那卡塞':'330b4214-dba7-468c-a67e-b1057f4628da',
   '枸橼酸铁':'aadd18e0-3752-11e4-8510-0800200c9a66','环硅酸锆钠':'7f7ed64d-8480-4143-a207-29c24a0b9363',
   '帕替罗默':'bf002984-d6c9-46df-aecb-a07733f763c1','肝素钠':'6c181d7e-aed2-4975-30ac-d39a94cca7ec',
   '利奈唑胺':'3e0d868d-f419-47e8-a3bc-41ececac468b','阿托伐他汀钙':'a92f2742-1763-4a02-94b7-e8db714eb2f4',
   '奥美拉唑':'54612d26-9e1a-1960-e063-6394a90a5784','呋塞米':'a23fc1e0-2d16-43a8-a34e-f6505dcd6316'
 }
 const productExamples={
   '美托洛尔':['倍他乐克 · 琥珀酸美托洛尔缓释片 47.5 mg','烟台'],
   '缬沙坦':['代文 · 胶囊 80 mg','烟台'],
   '厄贝沙坦':['安博维 · 片剂 0.15 g','烟台'],
   '氨氯地平':['络活喜 · 苯磺酸氨氯地平片 5 mg','烟台'],
   '阿托伐他汀钙':['立普妥 · 片剂 20 mg','烟台'],
   '非洛地平':['波依定 · 缓释片 2.5 mg 或 5 mg','济宁'],
   '比索洛尔':['康忻 · 富马酸比索洛尔片 5 mg','济宁'],
   '瑞舒伐他汀钙':['可定 · 片剂 10 mg','济宁'],
   '阿司匹林':['拜阿司匹灵 · 肠溶片 0.1 g','济宁']
 }
 const lists={
   '烟台':'https://www.yantai.gov.cn/art/2025/8/25/art_43245_3286075.html',
   '济宁':'https://dlrk.jining.gov.cn/art/2026/4/28/art_91842_2879444.html'
 }
 const guidance={
   HGB:'核对近期促红治疗、补铁、出血和输血记录。',HCT:'核对促红治疗和透析前后容量变化。',
   FER:'核对补铁与炎症情况，铁蛋白升高不能单独证明铁过量。',TSAT:'核对补铁与采血的先后顺序，结合铁蛋白。',FE:'核对近期补铁和采血时间。',MCV:'核对营养补充记录及相关检查。',
   IP:'核对磷结合剂与进餐时间，结合钙及 PTH。',CA:'核对钙剂、维生素 D 类和拟钙剂。总钙与离子钙不可互代。',
   PTH:'核对甲旁亢治疗和钙磷变化，健康人区间不等于透析治疗目标。',
   K:'核对补钾、钾结合剂、利尿及心血管用药，同时排查标本溶血。',NA:'核对输入液体、利尿剂及容量变化。',MG:'核对利尿剂、部分钾结合剂和长期抑酸治疗。',
   CO2:'核对碱剂及透析时间，总二氧化碳不能单独确定酸碱障碍。',GLU:'核对进食、胰岛素和其他降糖治疗的时间。',
   PLT:'血小板下降时核对肝素暴露、近期抗感染治疗和计数趋势。',CK:'核对肌肉症状、近期运动及调脂药记录。',ALT:'核对调脂药等用药变化及肝功能趋势。'
 }
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s-]/g,'')
 const all=[],groups=[],byLab=new Map()
 let group
 for(const line of medicineText.trim().split('\n')){
   if(line.startsWith('#')){
     const [title,topic,context]=line.slice(1).split('|')
     group={title,topic,context};groups.push(group);continue
   }
   const [name,en,aliases,form,note,codes]=line.split('|')
   const labs=codes?codes.split(' '):[]
   const terms=[name,en,aliases,group.title].map(normalize)
   const drug={name,en,aliases,form,note,labs,group,terms}
   all.push(drug)
   for(const code of labs){
     if(!byLab.has(code))byLab.set(code,[])
     byLab.get(code).push(drug)
   }
 }
 function search(raw='',category=''){
   const q=normalize(raw)
   const exact=LabNotes.find(raw)
   if(exact&&byLab.has(exact.code))return byLab.get(exact.code)
     .filter(d=>!category||d.group.title===category)
     .sort((a,b)=>Number(b.terms[0]===q)-Number(a.terms[0]===q))
   let matched
   if(q&&typeof Device!=='undefined'&&typeof Device.medicineNames==='function'){
     try{
       const names=JSON.parse(Device.medicineNames(q))
       if(Array.isArray(names))matched=new Set(names)
     }catch{ /* The same bundled catalog works without the Android bridge. */ }
   }
   return all.filter(d=>(!category||d.group.title===category)&&
     (!q||(matched?matched.has(d.name):d.terms.some(t=>t.includes(q)))))
     .sort((a,b)=>Number(b.terms[0]===q)-Number(a.terms[0]===q))
 }
 // For these analytes assess() checks only general unit syntax. Restrict the
 // extra panel without changing any existing red flags or export semantics.
 const extraUnits={
   FER:['ug/L','ng/mL'],FE:['umol/L','ug/dL'],MG:['mmol/L','mg/dL','mEq/L'],
   PTH:['pg/mL','ng/L','pmol/L'],CO2:['mmol/L','mEq/L'],ALT:['U/L','IU/L'],CK:['U/L','IU/L']
 }
 function related(entry,row,state){
   if(!entry||!state.abnormal||state.review||!byLab.has(entry.code))return []
   const allowed=extraUnits[entry.code]
   if(allowed&&!allowed.includes(LabNotes.unitKey(row.unit)))return []
   const low=state.label.startsWith('↓'), high=state.label.startsWith('↑')
   if(!low&&!high)return []
   if(entry.code==='PLT'&&!low||['CK','ALT'].includes(entry.code)&&!high)return []
   return byLab.get(entry.code)
 }
 function add(parent,tag,text){
   const el=document.createElement(tag)
   if(text!==undefined)el.textContent=text
   parent.append(el);return el
 }
 function fold(parent,title,draw){
   const box=add(parent,'details')
   box.style.cssText='padding:6px 0;border-top:1px solid #e7eeee;overflow-wrap:anywhere'
   const head=add(box,'summary',title)
   head.style.cssText='cursor:pointer;min-height:32px;line-height:1.6;font-size:15px;padding:7px 0;color:#12645f'
   box.ontoggle=()=>{if(box.open&&box.children.length===1)draw(box)}
   return box
 }
 const warning='仅供核对已有用药。收录不代表正在使用、适合血透患者或应当调整处方。'
 function card(root,d){
   fold(root,d.name+' · '+d.form,box=>{
     add(box,'strong',d.en)
     const example=productExamples[d.name]
     if(example)add(box,'p','规格示例（非用量）　'+example[0])
     if(d.aliases)add(box,'p','检索词　'+d.aliases)
     add(box,'p',d.group.title+'　'+d.group.context)
     add(box,'p','核对重点　'+d.note)
     if(d.labs.length)add(box,'p','相关检验　'+d.labs.map(c=>LabNotes.entries.find(e=>e.code===c).name).join('、'))
     const source=add(box,'a','在线查美国说明书 · DailyMed ↗')
     source.href='https://dailymed.nlm.nih.gov/dailymed/search.cfm?query='+encodeURIComponent(d.en)
     source.target='_blank';source.rel='noopener noreferrer'
     source.style.cssText='display:inline-block;color:#006859;padding:10px 0;font-weight:600'
     if(typeof Device!=='undefined'&&typeof Device.openLabel==='function'){
       source.onclick=event=>{event.preventDefault();Device.openLabel(d.en)}
     }
     add(box,'p','在浏览器按英文名查询，请核对成分、剂型与地区差异。')
     fold(box,'资料线索与版本',src=>{
       add(src,'p','编写于 2026-12-23 · 待药师审核。剂型为举例，专题资料不等于本品说明书。')
       add(src,'p',topics[d.group.topic].join('　'))
       if(example)add(src,'p',example[1]+' · 药品公示　'+lists[example[1]])
       if(labels[d.name])add(src,'p','美国说明书示例 · DailyMed　https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+labels[d.name])
       add(src,'p','国内品种请按批准文号核实最新说明书及本院药品目录。')
     })
   })
 }
 function render(root,hits){
   root.replaceChildren()
   if(!hits.length){add(root,'p','未找到匹配项。可改用通用名、英文名或取消分类筛选。');return}
   for(const g of groups){
     const rows=hits.filter(d=>d.group===g)
     if(!rows.length)continue
     const section=add(root,'div')
     section.style.cssText='padding:12px 0 4px'
     add(section,'strong',g.title+' · '+rows.length)
     for(const d of rows)card(section,d)
   }
 }
 function attach(root,e,row,state,title){
   const drugs=related(e,row,state)
   if(!drugs.length)return
   title.textContent='查看参考资料与高低原因 · 用药核对'
   fold(root,'相关用药核对 · '+drugs.length+' 种',box=>{
     add(box,'p',warning)
     add(box,'p',guidance[e.code])
     render(add(box,'div'),drugs)
   })
 }
 function mount(host){
   const heading=add(host,'summary','药品手册 · '+all.length+' 种')
   heading.style.cssText='color:#006859;font-size:16px;cursor:pointer'
   host.ontoggle=()=>{
     if(!host.open||host.children.length>1)return
     add(host,'p',warning+' 资料待药师审核，非完整说明书。')
     const bar=add(host,'div')
     bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap'
     const input=add(bar,'input'),filter=add(bar,'select')
     input.type='search';input.autocomplete='off';input.maxLength=80
     input.placeholder='药名、别名、指标，如 血磷'
     input.setAttribute('aria-label','搜索药品或关联指标')
     filter.setAttribute('aria-label','药品分类')
     input.style.cssText='flex:2 1 215px;min-height:44px'
     filter.style.cssText='flex:1 1 130px;min-height:44px;font:inherit;border-radius:9px;border:1px solid #b2cbca;background:white;color:inherit'
     add(filter,'option','全部分类').value=''
     for(const g of groups)add(filter,'option',g.title).value=g.title
     const count=add(host,'p'),list=add(host,'div')
     count.setAttribute('role','status')
     const update=()=>{
       const hits=search(input.value,filter.value)
       count.textContent='离线查询 · '+hits.length+' 种'
       render(list,hits)
     }
     input.oninput=filter.onchange=update
     update()
   }
 }
 return {all,groups,topics,labels,byLab,guidance,related,attach,search,mount,card}
})()
