import {providers,layouts,fields,validRequest} from './vision.mjs'
import {evaluate,sequence} from './lab.mjs'

const $=id=>document.getElementById(id)
function add(parent,tag,text){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  parent.append(el);return el
}
function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
function pixels([l,t,r,b],c){
  const x=Math.floor(l*c.width),y=Math.floor(t*c.height)
  return [x,y,Math.ceil(r*c.width)-x,Math.ceil(b*c.height)-y]
}
function download(record){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
  link.download='dialysis-followup.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
export function initScan(useReport){
  const picture=$('picture'),kind=$('kind'),provider=$('provider'),model=$('model')
  const consent=$('confirmScan'),key=$('apiKey'),run=$('recognize'),draft=$('draft')
  let original=null,rects=[],masks=[],active=0,drag=null,images=[],version=0,request=null
  const note=(text,focus=false)=>{
    $('progress').textContent=text
    if(focus)$('progress').focus()
  }
  function ready(){
    consent.disabled=!images.length||!!request
    run.disabled=consent.disabled||!consent.checked
  }
  function invalidate(){
    version++
    if(request)request.abort()
    request=null
    run.textContent='确认并识别'
    $('cancelScan').hidden=true
    consent.checked=false;ready();note('')
  }
  function clearPhoto(){
    invalidate();original=null;images=[];masks=[];drag=null
    picture.width=picture.height=1
    $('previews').replaceChildren();$('editor').hidden=true;ready()
  }
  function paint(temp){
    if(!original)return
    const ctx=picture.getContext('2d')
    ctx.drawImage(original,0,0,picture.width,picture.height)
    ctx.fillStyle='#000'
    for(const rect of masks)ctx.fillRect(...pixels(rect,picture))
    rects.forEach((rect,i)=>{
      ctx.fillStyle=i===active?'#00d6bd24':'#325add1a'
      ctx.strokeStyle=i===active?'#00aa88':'#325add'
      ctx.lineWidth=4
      const p=pixels(rect,picture)
      ctx.fillRect(...p);ctx.strokeRect(...p)
    })
    if(temp){
      ctx.fillStyle=active<0?'#000':'#00a18955'
      ctx.fillRect(...pixels(temp,picture))
    }
  }
  function preview(){
    invalidate();paint()
    const host=$('previews')
    host.replaceChildren()
    images=rects.map((rect,i)=>{
      const [x,y,w,h]=pixels(rect,original)
      const c=canvas(w,h),ctx=c.getContext('2d')
      ctx.drawImage(original,x,y,w,h,0,0,w,h)
      ctx.translate(-x,-y);ctx.fillStyle='black'
      for(const mask of masks)ctx.fillRect(...pixels(mask,original))
      const url=c.toDataURL('image/jpeg',.93)
      const title=layouts[kind.value][i][0]
      add(host,'span',title+' · '+w+' × '+h)
      const image=add(host,'img');image.alt=title+'发送预览';image.src=url
      c.width=c.height=1
      return url
    })
    $('maskCount').textContent='已遮挡 '+masks.length+' 处'
    $('undo').disabled=!masks.length
    ready()
  }
  function selectMode(i){
    active=i
    for(const b of $('modes').children)b.setAttribute('aria-pressed',String(Number(b.value)===i))
    paint()
  }
  function preset(){
    invalidate()
    const type=kind.value
    $('tip').textContent={
      follow:'横向拍全表头和首个日期列。默认避开姓名，可在核对时补录；仅虚拟姓名可框入。第二框从日期到干体重。',
      lab:'单栏或左右双栏均可。将表头、首行、末行和参考区间框在一起，排除个人信息。',
      stack:'同一张长图内有两份报告。分别框选上、下两张的检验表格，避免包括两份报告之间的个人信息。'
    }[type]
    if(!original)return
    masks=[];drag=null;rects=layouts[type].map(r=>r.slice(1))
    picture.width=Math.min(original.width,1400)
    picture.height=Math.round(original.height*picture.width/original.width)
    $('modes').replaceChildren()
    for(const [i,txt] of [...layouts[type].map(r=>r[0]),'遮挡'].entries()){
      const b=add($('modes'),'button',txt)
      b.value=i===rects.length?-1:i
      b.onclick=()=>selectMode(Number(b.value))
    }
    $('editor').hidden=false;selectMode(0);preview()
  }
  async function load(input){
    const file=input.files[0];input.value=''
    if(!file)return
    clearPhoto();draft.replaceChildren()
    const token=version
    try{
      if(file.size>25000000||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))throw Error()
      const img=new Image(),url=URL.createObjectURL(file)
      try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
      if(token!==version)return
      const ratio=Math.min(1,2800/Math.max(img.naturalWidth,img.naturalHeight))
      const c=canvas(Math.round(img.naturalWidth*ratio),Math.round(img.naturalHeight*ratio))
      if(Math.min(c.width,c.height)<160)throw Error()
      const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
      original=c;preset()
    }catch{
      if(token===version){clearPhoto();note('无法读取照片，请使用清晰的 JPG、PNG 或 WebP（不超过 25 MB）。',true)}
    }
  }
  for(const [button,input] of [['shoot','camera'],['choose','album']]){
    $(button).onclick=()=>$(input).click()
    $(input).onchange=()=>load($(input))
  }
  $('rotate').onclick=()=>{
    const c=canvas(original.height,original.width),ctx=c.getContext('2d')
    ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(original,0,0)
    original=c;preset()
  }
  $('preset').onclick=preset
  $('discard').onclick=()=>{clearPhoto();draft.replaceChildren();key.value=''}
  $('undo').onclick=()=>{masks.pop();preview()}
  kind.onchange=()=>{draft.replaceChildren();preset()}
  function point(e){
    const b=picture.getBoundingClientRect(),clip=n=>Math.max(0,Math.min(1,n))
    return [clip((e.clientX-b.left)/b.width),clip((e.clientY-b.top)/b.height)]
  }
  function rect(e){
    const [x,y]=point(e),[a,b]=drag.start
    return [Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)]
  }
  picture.onpointerdown=e=>{
    if(!e.isPrimary)return
    invalidate();picture.setPointerCapture(e.pointerId)
    drag={start:point(e),id:e.pointerId}
  }
  picture.onpointermove=e=>{if(drag?.id===e.pointerId)paint(rect(e))}
  picture.onpointercancel=()=>{drag=null;paint()}
  picture.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    const r=rect(e);drag=null
    if(r[2]-r[0] < (active<0 ? .003 : .025) || r[3]-r[1] < (active<0 ? .003 : .012)){
      paint();note('选框太小，已保留原选区。请从左上角拖至右下角。');return
    }
    if(active<0)masks.push(r)
    else rects[active]=r
    preview()
  }
  for(const [id,p] of Object.entries(providers))add(provider,'option',p.title).value=id
  function models(){
    key.value='';invalidate();model.replaceChildren()
    const p=providers[provider.value]
    for(const m of p.models)add(model,'option',m).value=m
    add(model,'option','自定义视觉模型 ID').value='other'
    $('custom').value='';$('custom').hidden=true
    $('destination').textContent='由本站转发到 '+new URL(p.url).hostname+'，使用所选服务的 API 额度，可能收费。密钥和裁片不写入本站数据库。'
  }
  provider.onchange=models
  model.onchange=()=>{invalidate();$('custom').hidden=model.value!=='other'}
  $('custom').oninput=key.oninput=invalidate
  consent.onchange=ready
  $('cancelScan').onclick=()=>{invalidate();note('已停止等待。已发出的请求可能仍会计费。')}
  window.addEventListener('pagehide',()=>{invalidate();key.value=''})
  function showDraft(result,type){
    draft.replaceChildren()
    if(result.record){
      const box=add(draft,'div');box.className='scan-card'
      add(box,'h2','随访单 · 待核对')
      add(box,'p','手写内容可能误读，请逐项对照原件。姓名若未发送可在这里补录。').className='help'
      const form=add(box,'div');form.className='pair'
      const check=add(box,'label');check.className='consent'
      const tick=add(check,'input');tick.type='checkbox'
      add(check,'span','已核对患者信息、日期和七行记录')
      const save=add(box,'button','下载随访 JSON');save.className='primary';save.disabled=true
      for(const name of fields){
        const input=add(add(form,'label',name),'input')
        input.autocomplete='off';input.value=result.record[name];input.placeholder='未识别或空白'
        input.oninput=()=>{result.record[name]=input.value;tick.checked=false;save.disabled=true}
      }
      tick.onchange=()=>{save.disabled=!tick.checked}
      save.onclick=()=>{if(tick.checked)download(result.record)}
    }else{
      result.reports.forEach((report,i)=>{
        const box=add(draft,'div');box.className='scan-card'
        const states=report.rows.map(r=>LabNotes.assess(r,evaluate))
        add(box,'h2',(type==='stack'?(i?'下单':'上单'):'化验单')+' · '+report.rows.length+' 项 · '+states.filter(s=>s.abnormal).length+' 异常')
        const warn=report.indexed?sequence(report.rows,report.total).join(' · '):'无印刷序号，按阅读顺序列出，请逐行核对。'
        if(warn)add(box,'p',warn).className='review'
        const button=add(box,'button','带入化验核对');button.className='primary';button.onclick=()=>useReport(report)
        const list=add(box,'ol')
        report.rows.forEach((row,j)=>{
          const el=add(list,'li',[row.no&&'原序号 '+row.no,row.name||'待核对',row.value,row.unit,row.range,states[j].label].filter(Boolean).join('　'))
          if(states[j].abnormal)el.className='bad'
          else if(states[j].review)el.className='review'
        })
      })
    }
  }
  run.onclick=async()=>{
    if(!consent.checked||run.disabled||drag||request)return
    const x={kind:kind.value,provider:provider.value,model:model.value==='other'?$('custom').value.trim():model.value,key:key.value.trim(),images}
    if(!validRequest(x)){note('请核对模型 ID 和 API Key，确认裁片合计小于约 6 MB。',true);return}
    if(!confirm('本次将向 '+providers[x.provider].title+' 的 '+x.model+' 发送预览中的 '+images.length+' 张裁片，可能产生费用。确认发送？'))return
    draft.replaceChildren()
    const token=++version
    const ctrl=new AbortController()
    request=ctrl;consent.checked=false;key.value='';ready()
    $('cancelScan').hidden=false;run.textContent='识别中…';note('正在识别，请不要切换模型或修改选区。')
    const timer=setTimeout(()=>ctrl.abort(),100000)
    try{
      const response=await fetch('/api/recognize',{method:'POST',headers:{'Content-Type':'application/json','X-Reader-Action':'confirmed'},body:JSON.stringify(x),redirect:'error',signal:ctrl.signal})
      const result=await response.json()
      if(token!==version)return
      if(!response.ok){note(result.message||'识别失败，请检查密钥和模型。',true);return}
      showDraft(result,x.kind)
      note('已生成待核对草稿，请对照原图确认。',true)
    }catch{
      if(token===version)note('网络异常或请求超时，请检查登录状态和服务。未自动重发。',true)
    }finally{
      clearTimeout(timer)
      if(token===version){request=null;run.textContent='确认并识别';$('cancelScan').hidden=true;ready()}
    }
  }
  models();preset();ready()
}
