// Normalized coordinates refer to the source page, never to a generated page.
// Use both ink and glyphs: order cannot be inferred from PDF object order.
function planReading(data){
  const {w,h,letters}=data, pixels=new Uint8ClampedArray(data.pixels)
  const rows=[]
  const dark=(x,y)=>{
    const i=4*(y*w+x)
    return pixels[i]+pixels[i+1]+pixels[i+2]<650
  }
  // Find horizontal bands and a continuous white gutter near the page centre.
  for(let y=0;y<h;y++){
    let left=w,right=-1,run=0,longest=0
    for(let x=0;x<w;x++)if(dark(x,y)){
      run=right===x-1?run+1:1;longest=Math.max(longest,run)
      left=Math.min(x,left);right=x
    }
    if(right<0)continue
    let r=rows[rows.length-1]
    if(!r||y>r.end+Math.max(1,h*.0016)){
      r={start:y,end:y,left,right,rule:false,ink:new Uint8Array(w),ids:[]}
      rows.push(r)
    }
    r.end=y;r.left=Math.min(r.left,left);r.right=Math.max(r.right,right)
    if(longest>w*.53)r.rule=true
    for(let x=left;x<=right;x++)if(dark(x,y))r.ink[x]=1
  }
  const original=()=>[{type:'image',box:[0,0,1,1]}]
  // Some unembedded CJK fonts retain character positions but yield empty
  // bitmaps. Account for these source glyphs without running OCR.
  for(const [ch,x,y,dx,dy,,missing] of letters){
    if(!missing||!ch.trim()||x<0||x>=1||y<0||y>=1)continue
    const mid=(y+dy/2)*h
    let r=rows.find(r=>mid>=r.start-1&&mid<=r.end+1)
    if(!r){
      r={start:Math.floor(y*h),end:Math.min(h-1,Math.ceil((y+dy)*h)),ink:new Uint8Array(w),ids:[],left:w,right:0}
      rows.push(r)
    }
    const a=Math.floor(x*w),b=Math.min(w,Math.ceil((x+dx)*w))
    r.ink.fill(1,a,b);r.left=Math.min(r.left,a);r.right=Math.max(r.right,b-1)
  }
  rows.sort((a,b)=>a.start-b.start)
  if(!rows.length||rows.length>500||letters.length>=20000)return original()
  const sizes=[]
  for(let i=0;i<letters.length;i++){
    const [c,x,y,dx,dy,f]=letters[i]
    if(!(x>=0&&x<1&&y>=0&&y<1))continue
    const mid=(y+dy/2)*h
    const r=rows.find(r=>mid>=r.start-1&&mid<=r.end+1)
    if(!r)continue
    r.ids.push(i)
    if(c.trim()&&f>0)sizes.push(f)
  }
  sizes.sort((a,b)=>a-b)
  const normal=sizes[sizes.length>>1]||10
  // Keep rows enclosed by wide horizontal rules intact, including table cells.
  let last=-1
  for(const [i,r] of rows.entries()){
    if(r.rule){
      if(last>=0&&r.end-rows[last].start<h*.22)
        for(let j=last;j<=i;j++)rows[j].table=true
      last=i
    }
    let best=0
    if(r.left<w*.38&&r.right>w*.62&&!r.rule){
      for(let x=Math.floor(.40*w);x<w*.6;x++){
        if(r.ink[x])continue
        const start=x
        while(x<w*.6&&!r.ink[x])x++
        const mid=(start+x)/2/w
        const score=(x-start)/w-.12*Math.abs(.5-mid)
        if((x-start)/w>=.015&&score>best){best=score;r.split=mid}
      }
    }
  }
  const result=[]
  function cut(first,last,left=0,right=1,side='image'){
    const top=Math.max(0,rows[first].start-1),end=Math.min(h,rows[last].end+2)
    let lo=w,hi=0
    for(let i=first;i<=last;i++){
      const r=rows[i]
      for(let x=Math.floor(left*w);x<Math.floor(right*w);x++)if(r.ink[x]){
        lo=Math.min(lo,x);hi=Math.max(hi,x+1)
      }
    }
    if(hi<=lo)return
    const x=Math.max(left,lo/w-.009),x2=Math.min(right,hi/w+.009)
    result.push({type:side,box:[x,top/h,x2-x,(end-top)/h]})
  }
  function text(r){
    const ids=r.ids.sort((a,b)=>letters[a][1]-letters[b][1])
    const str=ids.map(i=>letters[i][0]).join('').trim()
    const head=ids.filter(i=>letters[i][5]>normal*1.22).length>ids.length*.5
    const type=head?'heading':/^(【?摘\s*要|【?关键词|\[?Abstract|\[?Key\s*words)/i.test(str)?'abstract':'body'
    const prev=result[result.length-1]
    const box=[r.left/w,r.start/h,(r.right-r.left+1)/w,(r.end-r.start+1)/h]
    const join=prev?.lines&&type==='body'&&prev.type!=='heading'&&
      box[1]-prev.box[1]-prev.box[3]<.018&&Math.abs(box[0]-prev.box[0])<.05&&
      !/^(第.{1,6}[章节]|[一二三四五六七八九十]+、|DOI|收稿日期|引用本文)/i.test(str)
    if(join){
      prev.lines.push(ids)
      const b=prev.box,edge=Math.max(b[0]+b[2],box[0]+box[2])
      b[0]=Math.min(b[0],box[0]);b[2]=edge-b[0];b[3]=box[1]+box[3]-b[1]
    }else result.push({type,box,lines:[ids]})
  }
  function graphic(r){
    if(r.rule||r.table||!r.ids.length||r.end-r.start>h*.07)return true
    // Never discard an illustration sitting alongside text.
    const covered=new Uint8Array(w)
    for(const i of r.ids){
      const [,x,,dx]=letters[i]
      covered.fill(1,Math.max(0,Math.floor(x*w)-3),Math.ceil((x+dx)*w)+3)
    }
    let uncovered=0
    for(let x=r.left;x<=r.right;x++)if(r.ink[x]&&!covered[x])uncovered++
    return uncovered>w*.04
  }
  for(let i=0;i<rows.length;){
    const r=rows[i]
    if(r.split&&!r.table){
      let j=i,lo=.40,hi=.60,both=0,finish=i
      for(;j<rows.length;j++){
        const row=rows[j]
        if(row.rule||row.table)break
        let a,b
        if(row.split){a=b=Math.round(row.split*w);both++}
        else if(row.right<w*.49)a=b=row.right+1
        else if(row.left>w*.51)a=b=row.left-1
        else break
        while(a>0&&!row.ink[a-1])a--
        while(b<w&&!row.ink[b])b++
        if(Math.max(lo,a/w)>=Math.min(hi,b/w)){if(row.split)both--;break}
        lo=Math.max(lo,a/w);hi=Math.min(hi,b/w);finish=j
      }
      if(both>=3){
        const x=(lo+hi)/2
        cut(i,finish,0,x,'left');cut(i,finish,x,1,'right')
        i=finish+1;continue
      }
    }
    if(graphic(r)){
      let j=i
      while(j+1<rows.length&&(!rows[j+1].split||rows[j+1].table)&&graphic(rows[j+1])&&rows[j+1].start-rows[j].end<h*.035)j++
      cut(i,j);i=j+1
    }else{text(r);i++}
  }
  return result.length?result:original()
}
