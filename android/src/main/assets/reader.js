const $=id=>document.getElementById(id)
let preset,photo,rows=[],token=0,pending,busy=false,mode
const judgeRow=row=>LabNotes.assess(row,evaluate)
const isFollow=()=>!!preset.header
for(const [key,p] of Object.entries(layouts))$('mode').add(new Option(p.title,key))
function allow(){return !rows.length||confirm('继续将清空当前结果，是否已保存？')}
function change(){
  if(typeof closeFormReader==='function')closeFormReader()
  mode=$('mode').value
  preset=JSON.parse(JSON.stringify(layouts[mode]))
  $('number').checked=!!preset.numbered
  $('numberLine').hidden=$('labExtras').hidden=isFollow()
  rows=[];$('total').value='';$('msg').textContent=''
  controls();draw();render()
}
$('mode').onchange=()=>{if(allow())change();else $('mode').value=mode}
$('pick').onclick=()=>{if(allow())Device.choose(false)}
$('camera').onclick=()=>{if(allow())Device.choose(true)}
$('reset').onclick=()=>{if(allow()){photo=null;$('preview').width=1;change()}}
$('rotate').onclick=()=>{
  if(!photo||busy||!allow())return
  const c=document.createElement('canvas')
  c.width=photo.height;c.height=photo.width
  const ctx=c.getContext('2d')
  ctx.translate(c.width/2,c.height/2);ctx.rotate(Math.PI/2)
  ctx.drawImage(photo,-photo.width/2,-photo.height/2)
  const img=new Image()
  img.onload=()=>{photo=img;change()}
  img.src=c.toDataURL('image/jpeg',.95)
}
function showPhoto(data){
  const image=new Image()
  image.onload=()=>{photo=image;change()}
  image.src='data:image/jpeg;base64,'+data
}
function controls(){
 const root=$('controls');root.replaceChildren()
 function sliders(title,arr,names){
   const head=document.createElement('strong');head.textContent=title;root.append(head)
   const div=document.createElement('div');div.className='grid';root.append(div)
   names.forEach((name,i)=>{
     const l=document.createElement('label'),s=document.createElement('input')
     s.type='range';s.min=0;s.max=100;s.step=0.1;s.value=arr[i]
     s.oninput=()=>{arr[i]=+s.value;draw();summary();if(rows.length)$('msg').textContent='框线已变更，旧结果未更新，请重新识别。'}
     l.append(name,s);div.append(l)
   })
 }
 const edges=['左','上','右','下']
 sliders('数据区域',preset.box,edges)
 if(isFollow())sliders('患者基本信息',preset.header,edges)
 else{
   if(preset.split!==undefined)sliders('双栏分界',{get 0(){return preset.split},set 0(v){preset.split=v}},['中线'])
   preset.cuts.forEach((a,i)=>sliders(i?'右栏':'项目栏',a,['结果起点','单位起点','参考区间起点']))
 }
}
function bands(){
 const [a,t,b,u]=preset.box,mid=a+(b-a)*preset.split/100
 return preset.cuts.map((cuts,i)=>{
   const x=i?mid:a,r=i||preset.cuts.length===1?b:mid
   const edges=[0,...cuts,100].map(v=>x+(r-x)*v/100)
   return edges.slice(1).map((v,j)=>[edges[j],t,v,u])
 })
}
function boxes(){return isFollow()?followBoxes(preset.box,preset.header):bands().flat()}
function draw(){
 const c=$('preview');c.style.display=photo?'block':'none';$('rotate').disabled=$('openSheet').disabled=$('scan').disabled=!photo||busy
 if(!photo)return
 c.width=photo.width;c.height=photo.height
 const ctx=c.getContext('2d');ctx.drawImage(photo,0,0);ctx.lineWidth=Math.max(2,c.width/480)
 boxes().forEach(([x,y,r,b],i)=>{
   ctx.strokeStyle=['#038b6d','#0065ef','#b85c00','#8434c4'][i%4]
   ctx.strokeRect(x*c.width/100,y*c.height/100,(r-x)*c.width/100,(b-y)*c.height/100)
 })
}
function crop([x,y,r,b],scale){
 const c=document.createElement('canvas'),w=photo.width/100,h=photo.height/100
 c.width=Math.max(1,Math.round((r-x)*w*scale));c.height=Math.max(1,Math.round((b-y)*h*scale))
 const ctx=c.getContext('2d');ctx.drawImage(photo,x*w,y*h,(r-x)*w,(b-y)*h,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.97)
}
function receive(id,items){if(id===token&&pending){pending(items);pending=null}}
function recognize(url){
 return new Promise((resolve,reject)=>{
   const id=++token,timer=setTimeout(()=>receive(id,null),45000)
   pending=items=>{clearTimeout(timer);if(items)resolve(items);else reject(Error())}
   Device.scan(url.split(',')[1],id)
 })
}
function lock(v){
 busy=v
 document.querySelectorAll('input,button,select').forEach(e=>e.disabled=v)
 summary()
}
$('scan').onclick=async()=>{
 if(!photo||busy||!allow())return
 const regions=boxes()
 if(regions.some(([x,y,r,b],i)=>b<=y||r<x||(r===x&&(isFollow()||i%4!==2)))){
   $('msg').textContent='请按从左至右、从上至下的顺序调整边界。';return
 }
 const result=[]
 lock(true)
 try{
   if(isFollow()){
     for(const [i,box] of regions.entries()){
       $('msg').textContent='正在识别 '+followNames[i]
       const url=crop(box,Math.min(4,110000/(photo.width*(box[2]-box[0]))))
       const words=await recognize(url)
       const value=words.sort((a,b)=>a[1]-b[1]).map(w=>w[0]).join('').replace(/^(姓名|性别|年龄|首次透析时间)[:：]?/,'')
       result.push({name:followNames[i],value,url})
     }
   }else{
     for(const [i,set] of bands().entries()){
       const columns=[]
       const scale=Math.min(3,240000/(photo.height*(preset.box[3]-preset.box[1])))
       for(const box of set){
         $('msg').textContent='识别第 '+(i+1)+' 栏 · '+(columns.length+1)+'/4'
         columns.push(box[2]===box[0]?[]:await recognize(crop(box,scale)))
       }
       result.push(...groupBands(columns,$('number').checked,result.length))
     }
   }
   rows=result;$('total').value='';render()
   $('msg').textContent=rows.length?'已生成草稿。手写字、单位和数字可能有误，请核对。':'未读到文字，请重新调整框线。'
 }catch(e){$('msg').textContent='识别失败，原结果未更新。请调整图片后重试。'}
 finally{lock(false)}
}
function summary(reset=true){
 if(typeof DialysisKB!=='undefined')DialysisKB.update('kb',isFollow()?[]:rows)
 if(reset)$('ok').checked=false
 const errors=isFollow()?[]:sequence(rows,$('total').value)
 $('status').textContent=rows.length?(isFollow()?'随访信息 · 请核对手写字':'共 '+rows.length+' 项 · 标红 '+rows.filter(r=>judgeRow(r).abnormal).length+' 项　'+errors.join(' · ')):''
 $('save').disabled=busy||!rows.length||!$('ok').checked||!!errors.length
}
function render(){
 $('rows').replaceChildren()
 rows.forEach((row,i)=>{
   const card=document.createElement('article'),tag=document.createElement('strong'),grid=document.createElement('div')
   grid.className='grid'
   if(isFollow()){
     const pic=document.createElement('img');pic.src=row.url;pic.alt=row.name;card.append(pic)
   }else{
     const del=document.createElement('button');del.textContent='删除'
     del.onclick=()=>{if(confirm('删除该行？')){rows.splice(i,1);render()}}
     card.append(del)
   }
   card.append(tag,grid)
   const notesBox=document.createElement('details')
   let value
   function paint(){
     if(isFollow()){tag.textContent=row.name;return}
     const s=judgeRow(row);LabNotes.explain(notesBox,row,s);tag.textContent=s.label;tag.className=s.abnormal?'red':s.review?'warn':'';value.className=s.abnormal?'red':''
   }
   const fields=isFollow()?{value:'核对值'}:{no:'序号',name:'项目 / 代码',value:'结果',unit:'单位',range:'参考区间',flag:'原标记'}
   for(const [k,label] of Object.entries(fields)){
     const l=document.createElement('label'),input=document.createElement('input')
     if(k==='value')value=input
     input.value=row[k];input.autocomplete='off';input.oninput=()=>{row[k]=input.value;paint();summary()}
     l.append(label,input);grid.append(l)
   }
   if(isFollow())grid.style.display='block';else card.append(notesBox)
   if(photo){
     const retry=document.createElement('button')
     retry.textContent='框选重读 · RapidOCR / AI'
     retry.style.cssText='float:none;width:100%;margin-top:8px'
     retry.onclick=()=>openReview(row,i)
     card.append(retry)
   }
   paint();$('rows').append(card)
 })
 summary()
}
$('add').onclick=()=>{
 let n=1;while(rows.some(r=>+r.no===n))n++
 rows.push({no:String(n),name:'',value:'',range:'',unit:'',flag:''});rows.sort(order);render()
}
$('sort').onclick=()=>{rows.sort(order);render()}
$('total').oninput=()=>summary()
$('ok').onchange=()=>summary(false)
$('save').onclick=()=>{
 summary(false);if($('save').disabled)return
 const data=isFollow()?rows.map(({name,value})=>({name,value})):[...rows].sort(order).map(r=>({...r,...judgeRow(r)}))
 Device.save(JSON.stringify({type:preset.title,rows:data},null,2))
}
change()
