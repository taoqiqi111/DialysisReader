// Android application only. Networking is handled by CloudReview on the Java bridge.
const FormReader=(()=>{
 const services=[
   ['阿里云百炼 · 北京','https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions','qwen3-vl-plus'],
   ['阿里云百炼 · 新加坡','https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions','qwen3-vl-plus'],
   ['OpenRouter','https://openrouter.ai/api/v1/chat/completions','qwen/qwen3-vl-235b-a22b-instruct'],
   ['自定义兼容接口','','']
 ]
 const pane=$('sheet'),draft=$('sheetDraft'),consent=$('sheetConsent'),send=$('sheetSend')
 const key=$('sheetKey'),url=$('sheetUrl'),model=$('sheetModel'),service=$('sheetService')
 const msg=text=>{$('sheetNotice').textContent=text}
 let crops=[],kind='',serial=0,active=false,timer,targets=[]
 function add(parent,tag,text){
   const el=document.createElement(tag)
   if(text!==undefined)el.textContent=text
   parent.append(el);return el
 }
 function resetConsent(){
   consent.checked=false;send.disabled=true
 }
 function setActive(v){
   active=v
   for(const el of [key,url,model,service,consent,$('demoHead'),$('bothSheets'),$('restoreSheet')])el.disabled=v
   for(const c of crops)c.style.pointerEvents=v?'none':'auto'
   resetConsent()
 }
 const hasStore=typeof localStorage!=='undefined'
 const CFG_KEY='dialysis_cloud_cfg_v1'
 function loadCfg(){
   if(!hasStore)return
   try{
     const c=JSON.parse(localStorage.getItem(CFG_KEY)||'{}')
     if(c.service!==undefined){service.value=String(c.service);configure()}
     if(c.url&&!url.readOnly)url.value=c.url
     if(c.model)model.value=c.model
     if(c.key)key.value=c.key
   }catch{}
 }
 function saveCfg(){
   if(!hasStore)return
   try{localStorage.setItem(CFG_KEY,JSON.stringify({service:service.value,url:url.value.trim(),model:model.value.trim(),key:key.value.trim()}))}catch{}
 }
 function close(){
   serial++;clearTimeout(timer);setActive(false)
   if(!hasStore)key.value=''
   pane.hidden=true;msg('')
   $('demoHead').checked=$('bothSheets').checked=false
   crops=[];targets=[];$('sheetCrops').replaceChildren();draft.replaceChildren();$('returnSheet').hidden=true
 }
 function configure(){
   const [,endpoint,name]=services[+service.value]
   url.value=endpoint;url.readOnly=!!endpoint;model.value=name;if(!hasStore)key.value='';resetConsent()
 }
 services.forEach(([title],i)=>service.add(new Option(title,String(i))))
 service.value='0';configure();loadCfg()
 service.onchange=()=>{configure();saveCfg()}
 for(const el of [url,model,key])el.oninput=()=>{resetConsent();saveCfg()}
 consent.onchange=()=>{send.disabled=active||!consent.checked||!crops.length}
 function preview(){
   if(active)return
   resetConsent();msg('');draft.replaceChildren();$('returnSheet').hidden=true
   const host=$('sheetCrops');host.replaceChildren();crops=[]
   const pair=(mode==='upper'||mode==='lower')&&$('bothSheets').checked
   kind=isFollow()?($('demoHead').checked?'demo':'follow'):pair?'pair':'lab'
   targets=pair?['upper','lower']:[mode]
   const regions=targets.map(k=>[layouts[k].title,k===mode?preset.box:layouts[k].box])
   if(kind==='demo')regions.unshift(['虚拟患者表头',preset.header])
   $('sheetHint').textContent=kind==='follow'?'仅发送首个日期列的七行。采用后由手机识别表头四项。':
     kind==='demo'?'表头也会发送，请确认全部为虚拟数据。':
     pair?'按上单、下单顺序分别识别。另一张使用默认框，若不合适请分开调整和识别。':'仅发送检验表格，不要包括患者信息。'
   if(regions.some(([, [x,y,r,b]])=>r<=x||b<=y)){
     msg('选区无效，请返回调整边界。');return
   }
   for(const [label,[x,y,r,b]] of regions){
     add(host,'strong',label)
     const c=add(host,'canvas'),w=photo.width/100,h=photo.height/100
     c.width=Math.max(1,Math.round((r-x)*w));c.height=Math.max(1,Math.round((b-y)*h))
     const ctx=c.getContext('2d')
     ctx.drawImage(photo,x*w,y*h,(r-x)*w,(b-y)*h,0,0,c.width,c.height)
     dragBox(c,(a,t,width,height)=>{
       ctx.fillStyle='#000';ctx.fillRect(a-2,t-2,width+4,height+4)
     },resetConsent)
     crops.push(c)
   }
 }
 $('demoHead').onchange=$('bothSheets').onchange=$('restoreSheet').onclick=preview
 $('openSheet').onclick=()=>{
   if(!photo||busy||active)return
   if(draft.children.length&&!confirm('开始新识别会清除上次 AI 草稿，是否继续？'))return
   close();$('sheetTitle').textContent=preset.title
   $('demoLine').hidden=!isFollow();$('pairLine').hidden=!['upper','lower'].includes(mode)
   if(hasStore){$('demoHead').checked=isFollow();loadCfg()}
   pane.hidden=false;pane.scrollTop=0;preview()
   if(hasStore&&crops.length){consent.checked=true;send.disabled=false}
 }
 $('closeSheet').onclick=()=>{
   if(active&&!confirm('停止等待不会撤回已发出的请求。确认退出？'))return
   close()
 }
 $('returnSheet').onclick=()=>{if(!busy){pane.hidden=false;draft.scrollIntoView()}}
 send.onclick=()=>{
   if(!photo||busy||active||pane.hidden||!consent.checked||!crops.length)return
   resetConsent()
   let endpoint
   try{
     endpoint=new URL(url.value.trim())
     const okScheme=hasStore?(endpoint.protocol==='https:'||endpoint.protocol==='http:'):endpoint.protocol==='https:'; if(!okScheme||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||
        !endpoint.pathname.endsWith('/chat/completions'))throw Error()
   }catch{return msg('请核对 HTTP/HTTPS 接口地址，末尾应为 /chat/completions。')}
   const name=model.value.trim(),secret=key.value.trim()
   const okKey=hasStore?(!secret||/^[!-~]{1,512}$/.test(secret)):/^[!-~]{1,512}$/.test(secret); if(!/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,119}$/.test(name)||!okKey)return msg('请检查模型 ID 和 API Key。')
   const images=crops.map(c=>c.toDataURL('image/jpeg',.93))
   const payload=JSON.stringify(images)
   if(payload.length>8000000||images.some(v=>v.length>6000000||!v.startsWith('data:image/jpeg;base64,/9j/')))return msg('裁片过大或无效，请缩小范围或分开识别。')
   if(!hasStore&&!confirm('将发送 '+images.length+' 张预览裁片和内置提示词，密钥交给下列服务。可能产生费用。\n'+endpoint.href+'\n模型 '+name+(kind==='demo'?'\n包含虚拟表头':'')+'\n确认仅发送本次？'))return
   const id=++serial
   setActive(true);if(!hasStore)key.value='';draft.replaceChildren();$('returnSheet').hidden=true
   msg('云端识别中，原核对表未修改。')
   timer=setTimeout(()=>reply(id,null),110000)
   try{Device.readSheet(endpoint.href,name,secret,kind,payload,id)}catch{reply(id,null)}
 }
 function cell(v){
   if(v==null)return ''
   if(!['string','number'].includes(typeof v)||String(v).length>100)throw Error()
   return String(v).trim()
 }
 function parse(type,text){
   const data=JSON.parse(text.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,''))
   if(type==='follow'||type==='demo'){
     const values=followNames.map((name,i)=>({name,value:i<4&&type==='follow'?'':cell(data[name])}))
     if(!values.slice(4).some(r=>r.value))throw Error()
     return [{rows:values}]
   }
   if(!Array.isArray(data.reports)||data.reports.length!==(type==='pair'?2:1))throw Error()
   return data.reports.map(d=>{
     if(!Array.isArray(d.rows)||!d.rows.length||d.rows.length>300)throw Error()
     const items=d.rows.map(r=>{
       const item=Object.fromEntries(['no','name','value','unit','range','flag'].map(k=>[k,cell(r[k])]))
       if(!item.name&&!item.value&&!item.no)throw Error()
       return item
     })
     const printed=items.some(r=>r.no)
     if(printed&&items.every(r=>/^\d+$/.test(r.no)))items.sort(order)
     return {rows:items,total:cell(d.total),printed}
   })
 }
 async function adopt(report,target,type){
   if(active||busy||!allow())return
   const next=report.rows.map(r=>({...r}))
   let missing=false
   if(target==='follow'){
     const parts=boxes()
     if(parts.some(([x,y,r,b])=>r<=x||b<=y))return msg('请先返回调整随访表头和数据区域。')
     next.forEach((row,i)=>{row.url=crop(parts[i],2)})
     if(type==='follow'){
       lock(true)
       try{
         for(let i=0;i<4;i++){
           msg('手机本地识别表头 '+(i+1)+'/4')
           try{
             const words=await recognize(next[i].url)
             next[i].value=words.sort((a,b)=>a[1]-b[1]).map(w=>w[0]).join('').replace(/^(姓名|性别|年龄|首次透析时间)[:：]?/,'')
           }catch{missing=true}
         }
       }finally{lock(false);setActive(false)}
     }
   }else{
     if(target!==mode){
       mode=target;$('mode').value=target
       preset=JSON.parse(JSON.stringify(layouts[target]))
       controls();draw()
     }
     const numbered=type==='pair'?!!preset.numbered:$('number').checked
     if(!numbered&&!report.printed)next.forEach((r,i)=>{r.no=String(i+1)})
     $('number').checked=!!(numbered||report.printed)
   }
   rows=next;$('total').value='';pane.hidden=true;resetConsent();key.value=''
   $('returnSheet').hidden=false
   render()
   $('msg').textContent=(missing?'部分表头未识别，请手填。':'')+'已载入 AI 草稿，请对照原图核实。'+(target==='follow'?'':'请独立填写实际总项数。')
   $('status').scrollIntoView()
 }
 function reply(id,text){
   if(!active||id!==serial)return
   clearTimeout(timer);setActive(false)
   try{
     const reports=parse(kind,text)
     reports.forEach((report,i)=>{
       const target=targets[i],box=add(draft,'section'),lab=target!=='follow'
       add(box,'strong',layouts[target].title)
       if(lab){
         const errors=report.printed?sequence(report.rows,report.total):['无印刷序号，请逐行核实']
         add(box,'p',report.rows.length+' 项 · '+errors.join(' · '))
       }
       const use=add(box,'button','采用此单并核对')
       use.className='primary';use.onclick=()=>adopt(report,target,kind)
       report.rows.forEach((r,j)=>{
         const state=lab?judgeRow(r):null
         const line=add(box,'p',lab?[r.no||'·',r.name,r.value,r.unit,r.range,r.flag,state.label].join(' '):
           r.name+'　'+(kind==='follow'&&j<4?'采用后本机识别':r.value||'待核对'))
         if(state?.abnormal)line.className='red'
       })
     })
     msg('请核对后主动采用。仅替换所选单据，其他草稿可返回查看。')
     draft.scrollIntoView()
   }catch{
     draft.replaceChildren()
     msg('识别失败或内容不完整。请检查网络、模型、密钥和裁片。原结果未修改，不会自动重试。')
   }
 }
 return {close,reply,parse}
})()
function sheetReply(id,text){FormReader.reply(id,text)}
function closeFormReader(){FormReader.close()}
