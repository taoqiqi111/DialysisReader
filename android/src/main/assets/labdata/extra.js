// Read-only supplements. Never infer a match by substring or feed this data to assess().
const ExtraLabs=(()=>{
 const mapping=`
RBC rbc red-blood-cell-count
HGB hemoglobin_simple hemoglobin
HCT hct hematocrit
MCV mcv mean-corpuscular-volume
MCH mch mean-corpuscular-hemoglobin
MCHC mchc mchc
RDW-CV rdw_cv
RDW-SD rdw_sd
WBC wbc white-blood-cell-count
NEUT% neutrophils_pct
LYMPH% lymphocytes_pct
MONO% monocytes_pct
EOS% eosinophils_pct
BASO% basophils_pct
NEUT# neutrophils_abs absolute-neutrophil-count
LYMPH# lymphocytes_abs absolute-lymphocyte-count
MONO# monocytes_abs
EOS# eosinophils_abs
BASO# basophils_abs
PLT plt platelet-count
MPV mpv mean-platelet-volume
PCT-PLT plateletcrit
PDW pdw
TBIL bilirubin_total total-bilirubin
DBIL bilirubin_direct direct-bilirubin
IBIL - indirect-bilirubin
ALT alt alanine-aminotransferase
AST ast aspartate-aminotransferase
AST/ALT - ast-alt-ratio
GGT ggt gamma-glutamyl-transferase
ALP alp alkaline-phosphatase
CHE cholinesterase
TP total_protein total-protein
ALB albumin serum-albumin
GLO globulin serum-globulin
A/G albumin_globulin_ratio albumin-globulin-ratio
PALB prealbumin
CREA creatinine serum-creatinine
eGFR - estimated-gfr
UA uric_acid serum-uric-acid
K potassium serum-potassium
NA sodium serum-sodium
CL chloride serum-chloride
CA calcium serum-calcium
CO2 co2_total serum-carbon-dioxide
TG triglyceri serum-triglycerides
CHOL totalchole total-cholesterol
HDL-C hdlcholest hdl-cholesterol
LDL-C ldlcholest ldl-cholesterol
Lp(a) lipoprotei lipoprotein-a
GLU bloodgluco
CK ck
LDH ldh
AMY amylase_total
LIPS lipase serum-lipase
CRP crp
C3 - complement-c3
C4 - complement-c4
UACR - urine-albumin-creatinine-ratio
IP phosphate serum-phosphorus
MG magnesium serum-magnesium
FE iron serum-iron
FER ferritin serum-ferritin
TSAT transferrin_saturation transferrin-saturation
TRF transferrin
PTH pth
B2-MG beta2_microglobulin beta-2-microglobulin
BUN urea_bun blood-urea-nitrogen`
 const byCode=new Map(), aliases=new Map()
 for(const line of mapping.trim().split('\n')){
   const [code,key,slug]=line.split(' ')
   const h=healthLabs.find(x=>x.key===key),p=purpleLabs.find(x=>x.slug===slug)
   const entry=LabNotes.entries.find(x=>x.code===code)
   byCode.set(code,{h,p,entry,key,slug})
   for(const item of [h,p])if(item)aliases.set(item,entry)
 }
 // Independent approximate factors check the converter's raw result in both directions.
 const pairs=[
   ['CREA','mg/dL','µmol/L',88.4],['GLU','mg/dL','mmol/L',0.05551],
   ['ALB','g/L','g/dL',0.1],['HGB','g/L','g/dL',0.1],
   ['CA','mg/dL','mmol/L',0.2495],['TBIL','mg/dL','µmol/L',17.1],
   ...['CHOL','LDL-C','HDL-C'].map(code=>[code,'mg/dL','mmol/L',0.02586]),
   ['TG','mg/dL','mmol/L',0.01129],['MG','mg/dL','mmol/L',0.4114],
   ['UA','mg/dL','µmol/L',59.48],['FE','µg/dL','µmol/L',0.1791],
   ['PLT','×10⁹/L','cells/mm³',1000],['HCT','%','L/L',0.01],
   ['BUN','mmol/L (urea)','mg/dL (BUN)',2.8]
 ]
 const choices=pairs.flatMap(([c,a,b,f])=>[[c,a,b,f],[c,b,a,1/f]])
 function convert(code,raw,unit){
   const input=String(raw).trim(),from=String(unit).trim().replace(/^[μu](g|mol)\//,'µ$1/')
   if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(input))return null
   const pair=choices.find(([c,a])=>code===c&&from===a)
   if(!pair||!window.Health3Converter)return null
   const [,a,b,f]=pair,{h}=byCode.get(code),n=Number(input)
   if(!Number.isFinite(n)||!h.units.includes(a)||!h.units.includes(b))return null
   const run=(value,unitFrom,unitTo)=>window.Health3Converter.convertConcentration({
     value,unitFrom,unitTo,biomarkerKey:h.key,molarMass:h.molar_mass,valence:h.valence
   }).value
   const v=run(n,a,b)
   if(!Number.isFinite(v)||!Number.isFinite(n*f)||!(Math.abs(run(1,a,b)/f-1)<=0.001)||
      !(Math.abs(run(1,b,a)*f-1)<=0.001)||!(Math.abs(v-n*f)<=n*f*0.001))return null
   return {value:Number(v.toPrecision(6)),unit:b}
 }
 function add(parent,tag,text){
   const el=document.createElement(tag)
   if(text!==undefined)el.textContent=text
   parent.append(el)
   return el
 }
 function fold(parent,title,draw){
   const box=add(parent,'details')
   box.style.cssText='padding:8px 0;overflow-wrap:anywhere'
   add(box,'summary',title)
   box.ontoggle=()=>{if(box.open&&box.children.length===1)draw(box)}
   return box
 }
 function describe(box,item){
   add(box,'p','待审核的外部资料，仅供查阅。不同标本、检测方法和人群的区间可能不同，不用于本次标红或诊断。')
   if(item.slug){
     add(box,'strong','Clinical Biomarkers · '+item.name)
     add(box,'p','原文参考范围　'+(item.standardRange||'未列出'))
     for(const [label,list] of [['↑ 升高',item.elevated],['↓ 降低',item.low]]){
       add(box,'strong',label+'可能相关因素')
       const ul=add(box,'ul')
       for(const factor of list)add(ul,'li',factor)
     }
   }else{
     add(box,'strong','Health3 · '+item.name)
     add(box,'p','收录单位（仅部分支持换算）　'+item.units.join('、'))
     if(!item.ranges.length)add(box,'p','未收录参考区间')
     for(const [sex,start,end,lo,hi,unit,source] of item.ranges){
       const age=start==null&&end==null?'年龄未列':(start??'未列')+'–'+(end??'未列')+' 岁'
       const range=lo==null?'上限 '+hi:hi==null?'下限 '+lo:lo+'–'+hi
       add(box,'p',[({M:'男',F:'女'})[sex]||'性别未列',age,range+' '+unit,source].join(' · '))
     }
   }
 }
 function attach(parent,entry,row){
   const matched=byCode.get(entry.code)
   if(!matched)return
   const {p,h}=matched
   fold(parent,'扩展资料 · '+[p&&'Clinical Biomarkers',h&&'Health3'].filter(Boolean).join(' / '),box=>{
     const calc=row&&convert(entry.code,row.value,row.unit)
     if(calc)add(box,'p','Health3 单位换算　'+row.value+' '+row.unit+' ≈ '+calc.value+' '+calc.unit+'（请核对原值）')
     if(p)describe(box,p)
     if(h)describe(box,h)
   })
 }
 function calculator(root){
   fold(root,'单位换算 · Health3',box=>{
     const select=add(box,'select'),input=add(box,'input'),out=add(box,'p')
     select.style.cssText='max-width:100%;font:inherit;padding:8px'
     select.setAttribute('aria-label','项目与换算方向')
     input.placeholder='输入数值';input.inputMode='decimal';input.setAttribute('aria-label','待换算数值')
     out.setAttribute('aria-live','polite')
     choices.forEach(([code,a,b],i)=>{add(select,'option',byCode.get(code).entry.name+' · '+a+' → '+b).value=i})
     input.oninput=()=>{
       const [code,a]=choices[select.value],result=convert(code,input.value,a)
       out.textContent=result?'≈ '+result.value+' '+result.unit:input.value?'请输入非负数字并核对单位':'仅供核对，不修改报告。'
     }
     select.onchange=()=>{input.value='';input.oninput()}
     select.value='0';input.value='';input.oninput()
   })
 }
 const records=[...purpleLabs,...healthLabs].map(item=>{
   const e=aliases.get(item)
   const label=(e?e.name+' · ':'')+item.name+(item.abbreviation?' ('+item.abbreviation+')':'')+' · '+(item.slug?'Clinical Biomarkers':'Health3')
   return {item,label,index:LabNotes.norm([label,item.slug||item.key,...(e?.keys||[])].join(' '))}
 })
 function catalog(parent,q){
   const hits=records.filter(r=>!q||r.index.includes(q))
   if(hits.length)fold(parent,'外部资料 · '+hits.length+' 条',box=>{
     let i=0
     function more(){
       for(const r of hits.slice(i,i+15))fold(box,r.label,el=>describe(el,r.item))
       i+=15
       if(i<hits.length){
         const button=add(box,'button','显示更多')
         button.type='button';button.onclick=()=>{button.remove();more()}
       }
     }
     more()
   })
   return hits.length
 }
 function setup(root){
   calculator(root)
   fold(root,'数据来源与许可',box=>{add(box,'p',labCredits).style.whiteSpace='pre-wrap'})
 }
 return {attach,catalog,setup,byCode,convert,pairs}
})()
