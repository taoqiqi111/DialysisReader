// Apple-style Workspace layer: Home dock, Reminders, Clinical Calculator, Patient Archive (all clinical pickers, zero demo data).
// Strictly additive: binds only to ws* elements and switches views without breaking reader.js/review.js/sheet.js.
(()=>{
 if(typeof document==='undefined'||!document.getElementById('viewHome'))return
 const el=id=>document.getElementById(id)
 const hasStore=typeof localStorage!=='undefined'
 const KEY='dialysis_workspace_v1'
 const store={
   load(){
     if(!hasStore)return {patients:[],reminders:[]}
     try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return {patients:Array.isArray(d.patients)?d.patients:[],reminders:Array.isArray(d.reminders)?d.reminders:[]}}
     catch{return {patients:[],reminders:[]}}
   },
   save(s){if(hasStore)try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
 }
 const ws=store.load()
 let activePid=null

 const accessGroups=[
   {g:'自体动静脉内瘘（AVF）· 首选长期',o:['左前臂自体动静脉内瘘（AVF）','右前臂自体动静脉内瘘（AVF）','左肘部/上臂自体动静脉内瘘（AVF）','右肘部/上臂自体动静脉内瘘（AVF）']},
   {g:'移植物动静脉内瘘（AVG）',o:['左上肢人工血管内瘘（AVG）','右上肢人工血管内瘘（AVG）','下肢人工血管内瘘（AVG）']},
   {g:'中心静脉导管（CVC）· 长期/临时',o:['长期导管（TCC · 右颈内静脉）','长期导管（TCC · 左颈内静脉）','临时导管（NCC · 颈内静脉）','临时导管（NCC · 股静脉）','临时导管（NCC · 锁骨下静脉）']}
 ]
 const schema=[
   {k:'name',l:'姓名',t:'text',p:'请输入姓名'},
   {k:'sex',l:'性别',t:'select',o:['男','女']},
   {k:'age',l:'年龄',t:'number',p:'请输入年龄'},
   {k:'firstDate',l:'首次透析时间',t:'date'},
   {k:'date',l:'日期',t:'date'},
   {k:'access',l:'血管通路',t:'access'},
   {k:'signs',l:'临床表现/体征',t:'text',p:'请输入临床表现/体征'},
   {k:'freq',l:'实际透析频率',t:'select',o:['一周三次','一周两次','两周五次']},
   {k:'hdModel',l:'HD 透析器型号',t:'select',o:['E15H','E18H','HD150','HD180','FX80']},
   {k:'hdfModel',l:'HDF 透析器型号',t:'select',o:['FX600','HDF15']},
   {k:'anticoag',l:'抗凝剂',t:'select',o:['那曲肝素钙','甲磺酸萘莫司他']},
   {k:'dose',l:'剂量',t:'dose',u:['IU','mg/h']},
   {k:'dryWt',l:'干体重（kg）',t:'number',p:'请输入干体重'}
 ]
 const emptyBasic=()=>({name:'',sex:'',age:'',firstDate:'',date:'',access:'',signs:'',freq:'',hdModel:'',hdfModel:'',anticoag:'',doseVal:'',doseUnit:'IU',dryWt:''})

 let lastTab='home'
 function go(tab){
   const views={home:'viewHome',scan:'viewScan',patients:'viewPatients',ref:'viewRef'}
   const tabs={home:'tabHome',patients:'tabPatients',ref:'tabRef'}
   for(const k of Object.keys(views)){
     const node=el(views[k]);if(node)node.hidden=k!==tab
   }
   for(const k of Object.keys(tabs)){
     const btn=el(tabs[k]);if(btn)btn.classList.toggle('active',k===tab||(tab==='scan'&&k==='patients'))
   }
   if(tab!=='scan')lastTab=tab
   if(tab==='ref'){
     const b=el('browse'),c=el('catalog')
     if(b&&c&&!c.children.length&&typeof clinicalIndex==='function')clinicalIndex(c)
   }
   if(tab==='scan'){
     const p=ws.patients.find(x=>x.id===activePid)
     const lbl=el('wsScanTarget')
     if(lbl)lbl.textContent=p?'当前关联患者：'+((p.basic&&p.basic.name)||p.id):'识别化验单 / 随访表'
   }
   window.scrollTo(0,0)
 }
 el('tabHome').onclick=()=>go('home')
 el('tabPatients').onclick=()=>{renderPatients();go('patients')}
 el('tabLibrary').onclick=()=>{const b=el('pdfLibrary');if(b)b.click()}
 el('tabRef').onclick=()=>go('ref')
 window.DialysisGo=tab=>{if(tab==='patients')renderPatients();go(tab)}
 el('wsGoScanQuick').onclick=()=>go('scan')
 el('wsBackFromScan').onclick=()=>go(lastTab==='patients'?'patients':'home')
 if(el('wsRefCalcBtn'))el('wsRefCalcBtn').onclick=()=>openCalcModal()

 el('wsDockCam').onclick=()=>{go('scan');el('camera').click()}
 el('wsDockPick').onclick=()=>{go('scan');el('pick').click()}
 el('wsDockDrugs').onclick=()=>go('ref')
 el('wsDockRem').onclick=()=>openReminderModal()
 el('wsAddRemBtn').onclick=()=>openReminderModal()
 el('wsDockCalc').onclick=()=>openCalcModal()
 el('wsDockNew').onclick=()=>openPatientModal(null)
 el('wsNewArchiveTop').onclick=()=>openPatientModal(null)
 el('wsNewArchiveBtn').onclick=()=>openPatientModal(null)

 // Auto-switch to Scan tab whenever a photo arrives from Android camera/gallery
 const origShowPhoto=window.showPhoto
 if(typeof origShowPhoto==='function'){
   window.showPhoto=data=>{go('scan');origShowPhoto(data)}
 }

 // Reminders
 function renderReminders(){
   el('wsDueCount').textContent=String(ws.reminders.filter(r=>!r.done).length)
   const root=el('wsReminderList');root.replaceChildren()
   if(!ws.reminders.length){
     const p=document.createElement('p');p.textContent='暂无复查待办，点击右上角新增。';p.style.textAlign='center';root.append(p);return
   }
   ws.reminders.forEach(r=>{
     const row=document.createElement('div');row.className='list-row'
     const left=document.createElement('label');left.style.margin='0';left.style.flex='1'
     const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!r.done
     cb.onchange=()=>{r.done=cb.checked;store.save(ws);renderReminders()}
     const txt=document.createElement('span')
     txt.textContent=(r.name?r.name+' · ':'')+r.task+(r.date?'（'+r.date+'）':'')
     if(r.done)txt.style.textDecoration='line-through'
     left.append(cb,txt)
     const del=document.createElement('button');del.className='pill';del.textContent='删除'
     del.onclick=()=>{ws.reminders=ws.reminders.filter(x=>x.id!==r.id);store.save(ws);renderReminders()}
     row.append(left,del);root.append(row)
   })
 }

 function openModal(title,build){
   const m=el('wsModal');m.replaceChildren();m.hidden=false
   const back=document.createElement('button');back.textContent='‹ 关闭';back.style.marginBottom='8px'
   back.onclick=()=>{m.hidden=true}
   const sec=document.createElement('section')
   const h=document.createElement('strong');h.textContent=title;sec.append(h)
   build(sec,()=>m.hidden=true)
   m.append(back,sec)
 }

 function openReminderModal(){
   openModal('新增复查提醒',(sec,close)=>{
     const nameIn=document.createElement('input');nameIn.placeholder='患者姓名（可选）'
     const taskIn=document.createElement('input');taskIn.placeholder='复查事项，如 复查血常规与血钾'
     const dateIn=document.createElement('input');dateIn.type='date'
     const l1=document.createElement('label');l1.append('患者',nameIn)
     const l2=document.createElement('label');l2.append('事项',taskIn)
     const l3=document.createElement('label');l3.append('日期',dateIn)
     const save=document.createElement('button');save.className='primary';save.textContent='保存提醒'
     save.onclick=()=>{
       if(!taskIn.value.trim())return
       ws.reminders.unshift({id:Date.now(),name:nameIn.value.trim(),task:taskIn.value.trim(),date:dateIn.value,done:false})
       store.save(ws);renderReminders();close()
     }
     sec.append(l1,l2,l3,save)
   })
 }

 function openCalcModal(){
   openModal('透析临床计算器',(sec)=>{
     const g=document.createElement('div');g.className='grid'
     const mk=(lbl,val)=>{const l=document.createElement('label'),i=document.createElement('input');i.type='number';i.step='any';i.value=val;l.append(lbl,i);g.append(l);return i}
     const pre=mk('透前尿素 (mmol/L)','24.5'),post=mk('透后尿素 (mmol/L)','7.2')
     const uf=mk('超滤量 UF (L)','2.4'),wt=mk('透后体重 (kg)','63.5')
     const ca=mk('实测血钙 (mmol/L)','2.12'),alb=mk('白蛋白 (g/L)','36')
     const out=document.createElement('p');out.style.fontWeight='700';out.className='num'
     const calc=()=>{
       const a=+pre.value,b=+post.value,u=+uf.value,w=+wt.value,c=+ca.value,al=+alb.value
       let s=''
       if(a>0&&b>0&&b<a){const r=b/a,urr=(1-r)*100,ktv=-Math.log(r-0.032)+(4-3.5*r)*(u/(w||60));s='URR '+urr.toFixed(1)+'% · spKt/V '+ktv.toFixed(2)+'　'}
       if(c>0&&al>0){s+='校正血钙 '+(c+0.02*(40-al)).toFixed(2)+' mmol/L'}
       out.textContent=s||'请输入有效数值'
     }
     for(const i of [pre,post,uf,wt,ca,alb])i.oninput=calc
     sec.append(g,out);calc()
   })
 }

 function openPatientModal(existing){
   const draft=Object.assign(emptyBasic(),existing?existing.basic:{})
   openModal(existing?'编辑患者档案':'新建档案',(sec,close)=>{
     for(const f of schema){
       const l=document.createElement('label');l.append(f.l)
       if(f.t==='access'){
         const s=document.createElement('select');s.add(new Option('请选择血管通路',''))
         for(const g of accessGroups){
           const og=document.createElement('optgroup');og.label=g.g
           for(const o of g.o){const op=new Option(o,o);if(o===draft.access)op.selected=true;og.append(op)}
           s.append(og)
         }
         s.onchange=()=>{draft.access=s.value};l.append(s)
       }else if(f.t==='select'){
         const s=document.createElement('select');s.add(new Option('请选择',''))
         for(const o of f.o){const op=new Option(o,o);if(o===draft[f.k])op.selected=true;s.append(op)}
         s.onchange=()=>{draft[f.k]=s.value};l.append(s)
       }else if(f.t==='dose'){
         const row=document.createElement('div');row.className='flex';row.style.margin='4px 0'
         const iv=document.createElement('input');iv.type='number';iv.step='any';iv.placeholder='数值';iv.value=draft.doseVal;iv.oninput=()=>{draft.doseVal=iv.value}
         const su=document.createElement('select');su.style.width='110px';su.style.flexShrink='0'
         for(const u of f.u){const op=new Option(u,u);if(u===draft.doseUnit)op.selected=true;su.append(op)}
         su.onchange=()=>{draft.doseUnit=su.value}
         row.append(iv,su);l.append(row)
       }else{
         const i=document.createElement('input');i.type=f.t;if(f.t==='number')i.step='any';i.placeholder=f.p||'';i.value=draft[f.k]||''
         i.oninput=i.onchange=()=>{draft[f.k]=i.value};l.append(i)
       }
       sec.append(l)
     }
     const btn=document.createElement('button');btn.className='primary';btn.textContent='保存档案'
     btn.onclick=()=>{
       if(!draft.name.trim()){alert('请输入姓名');return}
       if(existing){existing.basic=draft;activePid=existing.id}
       else{const p={id:'P'+Date.now().toString().slice(-5),basic:draft,labs:[]};ws.patients.unshift(p);activePid=p.id}
       store.save(ws);renderPatients();renderPatientDetail();close();go('patients')
     }
     sec.append(btn)
   })
 }

 function renderPatients(){
   const q=(el('wsPatientSearch').value||'').trim().toLowerCase()
   const root=el('wsPatientList');root.replaceChildren()
   const hits=ws.patients.filter(p=>!q||JSON.stringify(p.basic).toLowerCase().includes(q))
   if(!hits.length){const p=document.createElement('p');p.textContent='暂无患者档案，点击右上角「＋ 新建档案」添加。';p.style.textAlign='center';root.append(p);return}
   hits.forEach(p=>{
     const b=p.basic||emptyBasic()
     const row=document.createElement('div');row.className='list-row';row.style.cursor='pointer'
     const info=document.createElement('div')
     const title=document.createElement('strong');title.textContent=b.name+(b.sex?' · '+b.sex:'')+(b.age?' · '+b.age+'岁':'')
     const sub=document.createElement('p');sub.style.margin='2px 0 0'
     sub.textContent=[b.access,b.freq,b.dryWt?b.dryWt+'kg':''].filter(Boolean).join(' · ')||'点击查看详情'
     info.append(title,sub)
     const openBtn=document.createElement('button');openBtn.className='pill';openBtn.textContent='详情 ›'
     row.onclick=()=>{activePid=p.id;renderPatientDetail()}
     row.append(info,openBtn);root.append(row)
   })
 }
 el('wsPatientSearch').oninput=renderPatients

 function renderPatientDetail(){
   const pane=el('wsPatientDetail')
   const p=ws.patients.find(x=>x.id===activePid)
   if(!p){pane.hidden=true;return}
   pane.hidden=false;pane.replaceChildren()
   const b=p.basic||emptyBasic()
   const head=document.createElement('div');head.className='between'
   const t=document.createElement('strong');t.textContent=b.name+' · 患者详情'
   const acts=document.createElement('div');acts.style.cssText='display:flex;gap:6px;flex-shrink:0'
   const edit=document.createElement('button');edit.className='pill';edit.textContent='编辑'
   edit.onclick=()=>openPatientModal(p)
   const del=document.createElement('button');del.className='pill danger-btn';del.textContent='删除'
   del.onclick=()=>{
     if(!confirm('确定删除患者「'+b.name+'」及其全部化验与用药记录？'))return
     ws.patients=ws.patients.filter(x=>x.id!==p.id);activePid=null
     store.save(ws);renderPatients();renderPatientDetail()
   }
   acts.append(edit,del);head.append(t,acts);pane.append(head)
   // Prominent Scan Entry inside Patient Detail
   const scanBtn=document.createElement('button')
   scanBtn.className='primary'
   scanBtn.style.margin='10px 0 6px'
   scanBtn.textContent='拍照 / 导入化验单或随访表识别'
   scanBtn.onclick=()=>{activePid=p.id;go('scan')}
   pane.append(scanBtn)
   for(const f of schema){
     const val=f.t==='dose'?(b.doseVal?b.doseVal+' '+b.doseUnit:''):b[f.k]
     if(!val)continue
     const row=document.createElement('div');row.className='list-row'
     const k=document.createElement('small');k.textContent=f.l
     const v=document.createElement('strong');v.textContent=val
     row.append(k,v);pane.append(row)
   }
   // Independent Patient Medications
   if(!Array.isArray(p.meds))p.meds=[]
   const mh=document.createElement('div');mh.className='between';mh.style.marginTop='14px'
   const mt=document.createElement('strong');mt.textContent='当前用药记录（'+p.meds.length+'）'
   const madd=document.createElement('button');madd.className='pill';madd.textContent='＋ 新增用药'
   madd.onclick=()=>openModal('新增用药 · '+b.name,(sec,close)=>{
     const nameIn=document.createElement('input');nameIn.placeholder='药品名称，如 蔗糖铁 / 罗沙司他'
     const doseIn=document.createElement('input');doseIn.placeholder='剂量与频次，如 100mg qd'
     const l1=document.createElement('label');l1.append('药品名称',nameIn)
     const l2=document.createElement('label');l2.append('剂量/频次',doseIn)
     const sv=document.createElement('button');sv.className='primary';sv.textContent='保存用药'
     sv.onclick=()=>{
       if(!nameIn.value.trim())return
       p.meds.unshift({id:Date.now(),name:nameIn.value.trim(),dose:doseIn.value.trim(),date:new Date().toISOString().slice(0,10)})
       store.save(ws);renderPatientDetail();close()
     }
     sec.append(l1,l2,sv)
   })
   mh.append(mt,madd);pane.append(mh)
   p.meds.forEach(m=>{
     const mr=document.createElement('div');mr.className='list-row'
     const mi=document.createElement('div')
     const mn=document.createElement('strong');mn.textContent=m.name
     const md=document.createElement('small');md.textContent=[m.dose,m.date].filter(Boolean).join(' · ')
     mi.append(mn,md)
     const rm=document.createElement('button');rm.className='pill';rm.textContent='移除'
     rm.onclick=()=>{p.meds=p.meds.filter(x=>x.id!==m.id);store.save(ws);renderPatientDetail()}
     mr.append(mi,rm);pane.append(mr)
   })
   if(p.labs&&p.labs.length){
     if(window.PdfLibrary){
       const related=document.createElement('div');related.className='kb-chips';related.style.marginTop='12px'
       pane.append(related);window.PdfLibrary.link(related,p.labs)
     }
     // Structured CDSS Review Card (Traceable CDS + Knowledge Base)
     if(typeof DialysisKB!=='undefined'){
       const evalRes=DialysisKB.evaluate(p.labs)
       if(evalRes.notes&&evalRes.notes.length){
         const card=document.createElement('div');card.className='cdss-card '+(evalRes.notes.join('').includes('紧急')?'high':'warn')
         const ct=document.createElement('div');ct.className='cdss-title'
         const cs=document.createElement('span');cs.textContent='临床辅助复核提示'
         const tg=document.createElement('span');tg.className='cdss-tag';tg.textContent=evalRes.notes.join('').includes('紧急')?'紧急评估':'待核对'
         ct.append(cs,tg);card.append(ct)
         const cl=document.createElement('div');cl.className='cdss-line';cl.style.whiteSpace='pre-line';cl.textContent=evalRes.notes.join('\n')
         card.append(cl)
         if(p.meds&&p.meds.length){
           const ml=document.createElement('div');ml.className='cdss-line';ml.textContent='用药核查：'+p.meds.map(x=>x.name+(x.dose?' '+x.dose:'')).join('、')
           card.append(ml)
         }
         pane.append(card)
       }
     }
     const hist=Array.isArray(p.labHistory)&&p.labHistory.length>1?p.labHistory[1].rows:null
     const lh=document.createElement('strong');lh.textContent='最近同步化验（'+p.labs.length+' 项'+(Array.isArray(p.labHistory)?' · 共 '+p.labHistory.length+' 次记录':'')+'，点击看原因）';lh.style.display='block';lh.style.marginTop='12px'
     pane.append(lh)
     const grid=document.createElement('div');grid.className='core-grid'
     p.labs.slice(0,18).forEach(r=>{
       const tile=document.createElement('button');tile.className='metric-tile'
       const s=judgeRow(r)
       if(s.abnormal)tile.classList.add('red')
       let delta=''
       if(hist){
         const prev=hist.find(x=>(x.name||'').trim()===(r.name||'').trim())
         const nv=parseFloat(r.value),pv=prev?parseFloat(prev.value):NaN
         if(Number.isFinite(nv)&&Number.isFinite(pv)&&nv!==pv)delta=(nv>pv?' ▲':' ▼')+(nv-pv>0?'+':'')+(nv-pv).toFixed(1)
       }
       tile.textContent=(r.name||'项')+'\n'+(r.value||'—')+' '+(r.flag||'')+delta
       tile.style.whiteSpace='pre-line';tile.style.fontSize='12px'
       tile.onclick=()=>{
         const box=document.createElement('details');box.open=true
         LabNotes.explain(box,r,s)
         openModal((r.name||'检验项')+' · '+(r.value||''),(sec)=>{sec.append(box)})
       }
       grid.append(tile)
     })
     pane.append(grid)
   }
 }

 el('wsSyncToPatient').onclick=()=>{
   if(!rows||!rows.length){alert('当前还没有识别或录入的记录');return}
   if(isFollow()){
     const b=emptyBasic()
     const map={'姓名':'name','性别':'sex','年龄':'age','首次透析时间':'firstDate','日期':'date','血管通路':'access','临床表现/体征':'signs','实际透析频率':'freq','透析器型号':'hdModel','抗凝剂':'anticoag','干体重（kg）':'dryWt'}
     rows.forEach(r=>{if(map[r.name]&&r.value)b[map[r.name]]=r.value})
     openPatientModal({id:'P'+Date.now().toString().slice(-5),basic:b,labs:[]})
     return
   }
   if(!ws.patients.length){alert('请先在「患者」页新建一个档案，再同步化验结果');return}
   const target=ws.patients.find(x=>x.id===activePid)||ws.patients[0]
   const snap=rows.map(r=>({...r}))
   if(!Array.isArray(target.labHistory))target.labHistory=target.labs&&target.labs.length?[{date:'历史',rows:target.labs}]:[]
   target.labHistory.unshift({date:new Date().toISOString().slice(0,10),rows:snap})
   target.labs=snap
   activePid=target.id;store.save(ws);renderPatientDetail();go('patients')
 }

 renderReminders();renderPatients()
})()
