// One isolated worker owns a single document. No OCR, network or PDF actions.
let api,mem,doc,ptr,count,scratch
function withPage(n,fn) {
  if(!Number.isInteger(n)||n<0||n>=count)throw Error('页码无效')
  const p=api.FPDF_LoadPage(doc,n)
  if(!p)throw Error('无法读取第 '+(n+1)+' 页')
  try{return fn(p)}finally{api.FPDF_ClosePage(p)}
}
function xy(p,x,y){
  const a=scratch+40
  api.FPDF_PageToDevice(p,0,0,100000,100000,0,x,y,a,a+4)
  return [mem.HEAP32[a>>2]/100000,mem.HEAP32[(a+4)>>2]/100000]
}
function outline(){
  const seen=new Set(),out=[]
  function walk(parent,level){
    if(level>24)return
    for(let b=api.FPDFBookmark_GetFirstChild(doc,parent);b;b=api.FPDFBookmark_GetNextSibling(doc,b)){
      if(seen.has(b)||seen.size>5000)return
      seen.add(b)
      const len=api.FPDFBookmark_GetTitle(b,0,0)
      let title=''
      if(len>2&&len<16384){
        const buf=mem._malloc(len)
        api.FPDFBookmark_GetTitle(b,buf,len)
        title=new TextDecoder('utf-16le').decode(mem.HEAPU8.slice(buf,buf+len-2)).trim()
        mem._free(buf)
      }
      const d=api.FPDFBookmark_GetDest(doc,b)
      const n=d?api.FPDFDest_GetDestPageIndex(doc,d):-1
      let added=false
      if(title&&n>=0&&n<count){
        const s=scratch
        let y=0
        if(api.FPDFDest_GetLocationInPage(d,s,s+4,s+8,s+12,s+16,s+20)&&mem.HEAP32[(s+4)>>2]){
          const top=mem.HEAPF32[(s+16)>>2]
          y=withPage(n,p=>Math.max(0,Math.min(.999,xy(p,0,top)[1])))
        }
        out.push({title,n,y,level,from:'书签'});added=true
      }
      walk(b,level+Number(added))
    }
  }
  walk(0,0)
  return out
}
function chars(p){
  const page=api.FPDFText_LoadPage(p), result=[]
  if(!page)return result
  try{
    const s=scratch
    for(let i=0,N=Math.min(20000,api.FPDFText_CountChars(page));i<N;i++){
      const cp=api.FPDFText_GetUnicode(page,i)
      if(!cp||cp>1114111)continue
      if(cp===10||cp===13){result.push(['\n']);continue}
      if(!api.FPDFText_GetCharBox(page,i,s,s+8,s+16,s+24))continue
      const [l,r,b,t]=mem.HEAPF64.slice(s>>3,(s>>3)+4)
      const [x1,y1]=xy(p,l,t),[x2,y2]=xy(p,r,b)
      const font=api.FPDFText_GetFontSize(page,i)
      const height=Math.abs(y2-y1)
      const missing=height<.0001 && cp>=0x3000 && cp<=0x9fff && font>0
      const dy=missing?font/api.FPDF_GetPageHeight(p):height
      result.push([String.fromCodePoint(cp),Math.min(x1,x2),Math.min(y1,y2)-(missing?dy*.85:0),Math.abs(x2-x1),dy,font,missing])
    }
    return result
  }finally{api.FPDFText_ClosePage(page)}
}
function headings(p,n){
  const all=chars(p),sizes=all.filter(a=>a[5]>0).map(a=>a[5]).sort((a,b)=>a-b)
  const normal=sizes[sizes.length>>1]||12
  const result=[]
  let line=[]
  function flush(){
    if(!line.length)return
    const title=line.map(a=>a[0]).join('').trim()
    const size=Math.max(...line.map(a=>a[5])),y=line[0][2]
    line=[]
    if(title.length<2||title.length>72||/[。；！？]$|[.·…]{3}/.test(title))return
    const match=title.match(/^(第[零一二三四五六七八九十百千0-9]+([章节篇])|([0-9]+(?:[.]\d+){0,3})[、.\s]|[一二三四五六七八九十]+、)/)
    if(match||size>=normal*1.28)result.push({title,n,y:Math.max(0,y-.008),level:match?.[2]==='节'?1:match?.[3]?match[3].split('.').length-1:size>=normal*1.55?0:1,from:'标题'})
  }
  for(const a of all){
    if(a.length===1){flush();continue}
    line.push(a)
  }
  flush();return result.slice(0,40)
}
async function run({op,bytes,n,width,password,scan,hybrid,cached}){
  if(op==='open'){
    api=await init({wasmBinary:Uint8Array.from(atob(binary),c=>c.charCodeAt(0))})
    mem=api.pdfium;api.FPDF_InitLibrary()
    scratch=mem._malloc(64);ptr=mem._malloc(bytes.byteLength)
    if(!ptr)throw Error('内存不足')
    mem.HEAPU8.set(new Uint8Array(bytes),ptr)
    doc=api.FPDF_LoadMemDocument(ptr,bytes.byteLength,password||'')
    if(!doc)throw Error(api.FPDF_GetLastError()===4?'PASSWORD':'PDF 损坏或格式不支持')
    count=api.FPDF_GetPageCount(doc)
    if(!count||count>20000)throw Error('页数超出支持范围')
    return {count,outline:scan?outline():[]}
  }
  return withPage(n,p=>{
    if(op==='headings')return headings(p,n)
    const ratio=api.FPDF_GetPageHeight(p)/api.FPDF_GetPageWidth(p)
    if(!Number.isFinite(ratio)||ratio<=0||ratio>100)throw Error('页面尺寸异常')
    const w=Math.max(1,Math.floor(Math.min(width,2600,Math.sqrt(4500000/ratio))))
    const h=Math.max(1,Math.round(w*ratio))
    const bitmap=api.FPDFBitmap_Create(w,h,0)
    if(!bitmap)throw Error('可用内存不足')
    let pixels
    try{
      api.FPDFBitmap_FillRect(bitmap,0,0,w,h,0xffffffff)
      api.FPDF_RenderPageBitmap(bitmap,p,0,0,w,h,0,17)
      const start=api.FPDFBitmap_GetBuffer(bitmap)
      pixels=mem.HEAPU8.slice(start,start+w*h*4).buffer
    }finally{api.FPDFBitmap_Destroy(bitmap)}
    const result={pixels,w,h,letters:chars(p)}
    if(hybrid){
      result.plan=cached?.w===w&&cached.h===h&&cached.length===result.letters.length
        ?cached.plan:planReading(result)
    }
    return result
  })
}
self.onmessage=async({data})=>{
  try{
    const result=await run(data)
    self.postMessage({id:data.id,result},result.pixels?[result.pixels]:[])
  }catch(e){self.postMessage({id:data.id,error:String(e.message||e)})}
}
