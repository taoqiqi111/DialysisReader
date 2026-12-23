// Remote review requires a new selection, a one-use checkbox and a confirmation.
// The bridge gets only the flattened, re-encoded canvas and a fixed field key.
let current,reviewId=0,selection=false,reply='',allowRemote=false,waiting=false
const labFields={name:'项目名称',value:'检验结果',unit:'单位',range:'参考区间',flag:'印刷标记'}
const area=$('area'),sample=$('sample')
const reviewHasStore=typeof localStorage!=='undefined'
const REVIEW_STORE='dr_review_cfg_v1'
function loadReviewCfg(){
  if(!reviewHasStore)return
  try{
    const c=JSON.parse(localStorage.getItem(REVIEW_STORE)||'{}')
    if(c.endpoint&&!$('endpoint').value)$('endpoint').value=c.endpoint
    if(c.model&&!$('model').value)$('model').value=c.model
    if(c.secret&&!$('secret').value)$('secret').value=c.secret
  }catch{}
}
function saveReviewCfg(){
  if(!reviewHasStore)return
  try{
    localStorage.setItem(REVIEW_STORE,JSON.stringify({
      endpoint:$('endpoint').value.trim(),
      model:$('model').value.trim(),
      secret:$('secret').value.trim()
    }))
  }catch{}
}
function invalidate(){
  reviewId++;reply='';$('suggestion').textContent='';$('consent').checked=reviewHasStore
  $('apply').disabled=true;$('notice').textContent=''
}
function redraw(){
  area.getContext('2d').drawImage(photo,0,0,area.width,area.height)
}
function openReview(row,i){
  current=row;selection=false;invalidate();loadReviewCfg()
  allowRemote=reviewHasStore||!isFollow()||i>=4
  $('remote').hidden=!allowRemote;$('remote').open=false
  $('panel').hidden=false;$('panel').scrollTop=0
  $('field').replaceChildren()
  if(isFollow())$('field').add(new Option(row.name,'value'))
  else{
    for(const [key,title] of Object.entries(labFields))$('field').add(new Option(title,key))
    $('field').value='value'
  }
  $('field').onchange=()=>{
    invalidate()
    $('which').textContent=(isFollow()?row.name:'第 '+row.no+' 项')+' · 原值 '+(row[$('field').value]||'空')
  }
  $('field').onchange()
  area.width=photo.width;area.height=photo.height;redraw()
  sample.width=1;sample.height=1;sample.style.display='none'
}
function finishReview(){
  invalidate();current=null;selection=false;waiting=false
  $('panel').hidden=true;if(!reviewHasStore)$('secret').value=''
  area.width=sample.width=1
  $('field').disabled=$('local').disabled=$('send').disabled=false
}
$('closeReview').onclick=finishReview
function dragBox(c,done,onEdit=invalidate){
  let start
  function pos(e){
    const r=c.getBoundingClientRect()
    return [Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*c.width),
      Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*c.height)]
  }
  c.onpointerdown=e=>{
    if(waiting||!e.isPrimary)return
    start=pos(e);c.setPointerCapture(e.pointerId)
  }
  c.onpointercancel=()=>{start=null}
  c.onpointermove=e=>{
    if(!start||c!==area)return
    const [x,y]=pos(e),ctx=c.getContext('2d');redraw()
    ctx.strokeStyle='#007b5f';ctx.lineWidth=4;ctx.strokeRect(...start,x-start[0],y-start[1])
  }
  c.onpointerup=e=>{
    if(!start)return
    const [x,y]=pos(e),[a,b]=start;start=null
    const w=Math.abs(x-a),h=Math.abs(y-b)
    if(w<3||h<3)return
    onEdit();done(Math.min(x,a),Math.min(y,b),w,h)
  }
}
dragBox(area,(x,y,w,h)=>{
  selection=false;sample.style.display='none'
  if(w*h>photo.width*photo.height*.28){
    $('notice').textContent='范围过大，请仅框选一个字段。';return
  }
  const scale=Math.min(4,1500/w,650/h)
  sample.width=Math.max(1,w*scale);sample.height=Math.max(1,h*scale)
  sample.getContext('2d').drawImage(photo,x,y,w,h,0,0,sample.width,sample.height)
  sample.style.display='block';selection=true
})
dragBox(sample,(x,y,w,h)=>{
  const ctx=sample.getContext('2d');ctx.fillStyle='#000'
  ctx.fillRect(x-3,y-3,w+6,h+6)
})
function startReview(cloud){
  if(waiting||!current)return
  if(!selection){$('notice').textContent='请在大图上框选目标单格。';return}
  const key=$('field').value,field=isFollow()?current.name:key
  const endpoint=$('endpoint').value.trim(),model=$('model').value.trim()
  if(cloud){
    if(!allowRemote||!$('consent').checked){$('notice').textContent='请先检查裁图并确认脱敏。';return}
    let url
    try{
      url=new URL(endpoint)
      const okScheme=reviewHasStore?(url.protocol==='https:'||url.protocol==='http:'):url.protocol==='https:'
      if(!okScheme||url.username||url.password||url.search||url.hash||
        !url.pathname.endsWith('/chat/completions')||!model)throw Error()
    }catch{ $('notice').textContent='请填写完整 HTTP/HTTPS 接口和视觉模型 ID。';return }
    if(!reviewHasStore){
      $('consent').checked=false
      if(!confirm('本次仅发送预览裁图和内置提示词，并向此地址提交所填 API Key。请核实脱敏及接收方。\n'+url.href+'\n模型 '+model+'\n字段 '+(labFields[field]||field)+'\n确认发送？'))return
    }else saveReviewCfg()
  }
  invalidate()
  const data=sample.toDataURL('image/jpeg',.97).split(',')[1]
  waiting=true;$('send').disabled=$('local').disabled=$('field').disabled=true
  $('notice').textContent=cloud?'云端复核中…':'RapidOCR 手机本地识别中…'
  if(cloud)Device.cloud(endpoint,model,$('secret').value.trim(),field,data,reviewId)
  else Device.rapidRead(data,reviewId)
}
$('local').onclick=()=>startReview(false)
$('send').onclick=()=>startReview(true)
for(const id of ['endpoint','model','secret'])$(id).oninput=()=>{if(!reviewHasStore)$('consent').checked=false;else saveReviewCfg()}
function candidate(id,text){
  if(id!==reviewId||!current)return
  waiting=false;$('send').disabled=$('local').disabled=$('field').disabled=false
  reply=(text||'').trim()
  $('notice').textContent=text===null?'复核失败，请核对配置或手动填写。':reply?'请对照裁图确认。':'无法确认，已保留原值。'
  $('suggestion').textContent=reply?'候选值　'+reply:''
  $('apply').disabled=!reply
}
$('apply').onclick=()=>{
  if(!current||!reply)return
  const target=current
  target[$('field').value]=reply;finishReview();render()
  $('rows').children[rows.indexOf(target)].scrollIntoView({block:'center'})
}
