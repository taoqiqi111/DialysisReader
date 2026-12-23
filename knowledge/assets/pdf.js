// Local, read-only PDF viewer. Notes share the original file via its document ID.
(() => {
  const host=document.createElement('div')
  document.body.append(host)
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  *{box-sizing:border-box} [hidden]{display:none!important}
  #screen{--bg:#f0f5f8;--paper:white;--ink:#153344;--dim:#57717e;--accent:#136d76;--edge:#dce7eb;
    font:15px/1.55 system-ui,sans-serif;position:fixed;inset:0;z-index:2147483640;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);text-align:left}
  #screen.dark{--bg:#11212c;--paper:#1d3140;--ink:#edf5f8;--dim:#a5b8c4;--accent:#63d6ce;--edge:#344957}
  .dark canvas{filter:invert(.89) hue-rotate(180deg)}
  header,footer,.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  header,footer{background:var(--paper);padding:8px;flex:none}
  header{border-bottom:1px solid var(--edge)}footer{justify-content:center;border-top:1px solid var(--edge)}
  strong{flex:1;min-width:0;font-size:16px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  input,button,textarea,select{font:inherit;color:var(--ink);background:var(--bg);border:none;border-radius:10px;padding:9px;min-width:0;max-width:100%}
  input,textarea,select{width:100%;margin:6px 0;border:1px solid var(--edge)}
  button{cursor:pointer;font-size:14px;font-weight:550;color:var(--accent);min-height:40px}
  .primary{background:#116b76;color:white}button:disabled{opacity:.42}
  .scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px}
  .card{padding:14px;border:1px solid var(--edge);border-radius:16px;background:var(--paper);margin:10px auto;overflow-wrap:anywhere;max-width:760px}
  small{display:block;color:var(--dim);font-size:13px;margin:5px 0}
  #reader{flex:1;display:flex;flex-direction:column;min-height:0}
  #viewport{flex:1;overflow:auto;overscroll-behavior:contain;position:relative}
  .page{position:relative;margin:0 auto 8px;background:white;box-shadow:0 2px 6px #1231;overflow:hidden}
  .page canvas,.layer,.mark{position:absolute;inset:0;width:100%;height:100%}
  .layer{user-select:text;-webkit-user-select:text;color:transparent;line-height:1;cursor:text}
  .layer span{position:absolute;white-space:pre;transform-origin:left top}
  .layer span::selection{background:#3194ef66;color:transparent}
  .mark{pointer-events:none;background:#ffbe253d;border:1px solid #d69416}
  #viewport.draw{touch-action:none}#viewport.draw .layer{user-select:none;-webkit-user-select:none}
  #sheet{position:absolute;bottom:0;inset-inline:0;background:var(--paper);max-height:84%;padding:16px 16px max(20px,env(safe-area-inset-bottom));border-radius:22px 22px 0 0;overflow:auto;box-shadow:0 -20px 60px #10263844;z-index:5;overflow-wrap:anywhere}
  #sheet .row{margin-top:7px}
  #message{font-size:13px;background:var(--paper);color:var(--accent);padding:5px 14px}
  #message:empty{display:none}
  #resume{position:absolute;right:8px;top:10px;z-index:3;opacity:.85}
  #screen.full header,#screen.full footer,#screen.full #message{display:none}
  #screen:not(.full) #resume{display:none}
  .danger{color:#c6544c} .stretch{flex:1;text-align:left}
  </style>
  <div id="screen" hidden>
  <header><button id="back">‹ 返回</button><strong id="name">医学文库</strong><button id="night">夜读</button></header>
  <div id="shelf" class="scroll"><div class="row"><button class="primary" id="import">＋ 导入 PDF</button><button id="notes">知识摘录</button></div>
  <input type="file" accept="application/pdf" id="pick" hidden>
  <input type="search" id="query" placeholder="搜索文献名称"><div id="list"></div></div>
  <div id="reader" hidden><div id="viewport"></div>
  <footer><button id="toc">目录</button><button id="prev">‹</button><button id="num"></button><button id="next">›</button><button id="clip" class="primary">摘录</button><button id="more">更多</button></footer>
  </div>
  <button id="resume">退出全屏</button><div id="message" role="status"></div><div id="sheet" hidden></div>
  </div>`
  const $=id=>root.getElementById(id)
  const screen=$('screen'),view=$('viewport'),sheet=$('sheet')
  const el=(p,t,s='',c='')=>{const a=document.createElement(t);a.textContent=s;a.className=c;p.append(a);return a}
  const say=s=>{$('message').textContent=s}
  const safely=fn=>async(...args)=>{try{await fn(...args)}catch(e){say(e.message||String(e))}}
  const button=(p,s,fn,c)=>{const b=el(p,'button',s,c);b.onclick=safely(fn);return b}
  const field=(label,value='',type='text')=>{const l=el(sheet,'label',label),a=el(l,type==='textarea'?'textarea':'input');if(type!=='textarea')a.type=type;a.value=value;return a}
  const closeSheet=()=>{sheet.hidden=true;sheet.replaceChildren()}
  function panel(title){
    closeSheet();sheet.hidden=false;sheet.scrollTop=0
    const r=el(sheet,'div','','row');el(r,'strong',title);button(r,'关闭',closeSheet)
  }
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
  let db,worker,book,books=[],serial=0,generation=0,paintId=0,page=0,zoom=1,continuous=true,mode='',target,saveTimer,opened=false
  const pending=new Map()
  function store(names,write,fn){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(names,write?'readwrite':'readonly')
      const req=fn(k=>tx.objectStore(k))
      tx.oncomplete=()=>resolve(req?.result)
      tx.onabort=()=>reject(Error('文库保存失败，请检查本机存储空间'))
    })
  }
  async function ready(){
    if(!db)db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('dialysis-pdf-library',1)
      req.onupgradeneeded=()=>{for(const k of ['books','files'])req.result.createObjectStore(k)}
      req.onerror=()=>reject(Error('无法打开本机文库'))
      req.onsuccess=()=>resolve(req.result)
    })
    books=(await store(['books'],false,s=>s('books').getAll())).sort((a,b)=>b.time-a.time)
  }
  const save=b=>store(['books'],true,s=>s('books').put(b,b.id))
  function stop(){
    generation++;paintId++;observer?.disconnect();clearTimeout(saveTimer);worker?.terminate();worker=null
    for(const p of pending.values())p.reject(Error(''))
    pending.clear();book=null;target=null;mode='';view.classList.remove('draw')
    screen.classList.remove('full');view.replaceChildren();closeSheet()
  }
  function call(op,values={},transfer=[]){
    return new Promise((resolve,reject)=>{
      const id=++serial
      pending.set(id,{resolve,reject});worker.postMessage({op,id,...values},transfer)
    })
  }
  async function engine(){
    if(!window.createPdfWorker)await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');tag.src='pdf-engine.js'
      tag.onload=resolve;tag.onerror=()=>reject(Error('离线阅读组件加载失败'));document.head.append(tag)
    })
  }
  async function enter(notes=false,query=''){
    if(book)await remember()
    stop();opened=true;screen.hidden=false;$('shelf').hidden=false;$('reader').hidden=true
    $('name').textContent='医学文库';$('query').value=query;say('');await ready();list(notes)
  }
  let listNotes=false
  function list(notes){
    listNotes=notes
    $('notes').textContent=notes?'返回书架':'知识摘录'
    $('query').placeholder=notes?'搜索标题、摘录、批注、指标':'搜索文献名称'
    const q=$('query').value.trim().toLowerCase(),out=$('list');out.replaceChildren()
    for(const b of books){
      if(notes){
        for(const item of b.notes.slice().reverse()){
          if(q&&!searchable(b,item).includes(q))continue
          const card=el(out,'div','','card')
          el(card,'b',item.title);el(card,'small',b.name+' · '+range(item)+' · '+item.category)
          if(item.text)el(card,'div',item.text)
          el(card,'small',[item.tags,item.note].filter(Boolean).join(' · '))
          const r=el(card,'div','','row')
          button(r,'定位原文',()=>open(b,null,item),'primary')
          button(r,'编辑',()=>editNote(b,item,true))
          button(r,'删除',async()=>{if(confirm('删除这条摘录？')){b.notes=b.notes.filter(x=>x!==item);await save(b);list(true);refreshLinks()}},'danger')
        }
      }else if(b.name.toLowerCase().includes(q)){
        const card=el(out,'div','','card')
        el(card,'b',b.name);el(card,'small','第 '+(b.n+1)+' / '+b.count+' 页 · '+b.outline.length+' 个标题 · '+b.notes.length+' 条摘录')
        const r=el(card,'div','','row')
        button(r,'继续阅读',()=>open(b),'primary')
        button(r,'删除',async()=>{
          if(!confirm('将删除文库原件及其全部摘录，手机源文件不受影响。'))return
          await store(['books','files'],true,s=>{s('books').delete(b.id);s('files').delete(b.id)})
          await enter();refreshLinks()
        },'danger')
      }
    }
    if(!out.children.length)el(out,'div',q?'没有匹配内容':notes?'阅读时选择「摘录」或在目录中保存章节。':'从手机选择 PDF，保留原版排版。文献与摘录仅存于本机，卸载应用会清除。','card')
  }
  const searchable=(b,i)=>[b.name,i.title,i.text,i.tags,i.note,i.category].join(' ').toLowerCase()
  const range=i=>'第 '+(i.n+1)+(i.end>i.n?'–'+(i.end+1):'')+' 页'
  $('query').oninput=()=>list(listNotes)
  $('notes').onclick=()=>{$('query').value='';list(!listNotes)}
  $('import').onclick=()=>$('pick').click()
  $('pick').onchange=safely(async()=>{
    const f=$('pick').files[0];$('pick').value=''
    if(!f)return
    if(f.size>128*1024*1024)throw Error('单份 PDF 请控制在 128 MB 以内')
    await open(null,f)
  })
  let busy=false
  async function open(b,file,item){
    if(busy)return
    busy=true;stop();const epoch=generation
    try{
      say('正在打开文献…');await engine()
      if(epoch!==generation)return
      const original=file||await store(['files'],false,s=>s('files').get(b.id))
      if(!original)throw Error('未找到 PDF 原件')
      let password='',info
      while(!info){
        const bytes=await original.arrayBuffer()
        if(epoch!==generation)return
        worker=window.createPdfWorker()
        worker.onmessage=({data})=>{
          const p=pending.get(data.id);pending.delete(data.id)
          if(p)data.error?p.reject(Error(data.error)):p.resolve(data.result)
        }
        worker.onerror=()=>{for(const p of pending.values())p.reject(Error('PDF 引擎无法启动，请检查 WebView 版本'));pending.clear()}
        try{info=await call('open',{bytes,password,scan:!b},[bytes])}
        catch(e){
          if(e.message!=='PASSWORD')throw e
          worker.terminate();password=prompt('请输入 PDF 打开密码，仅本次使用')
          if(!password)throw Error('已取消打开')
        }
      }
      if(!b){
        b={id:Date.now()+'-'+Math.random(),name:file.name,count:info.count,n:0,y:0,outline:info.outline,notes:[],time:Date.now()}
        await store(['books','files'],true,s=>{s('books').put(b,b.id);s('files').put(file.slice(0,file.size,'application/pdf'),b.id)})
        books.unshift(b)
      }
      if(epoch!==generation)return
      book=b;b.time=Date.now();zoom=1;target=item
      $('shelf').hidden=true;$('reader').hidden=false;$('name').textContent=b.name
      say('');await layout(item||b)
      if((!b.outline.length || b.until) && !b.scanned && epoch===generation)scan(epoch,b)
    }catch(e){if(epoch===generation){stop();$('shelf').hidden=false;$('reader').hidden=true;list(false);say(e.message)}}
    finally{busy=false}
  }
  async function scan(epoch,b){
    try{
      for(let i=b.until||0;i<b.count&&epoch===generation;i++){
        if(i%10===0)say('按已有文字层匹配标题 '+(i+1)+' / '+b.count)
        const found=await call('headings',{n:i})
        if(epoch!==generation)return
        b.outline.push(...found);b.until=i+1
        if(i%15===0)await save(b)
      }
      if(epoch!==generation)return
      b.scanned=true;await save(b)
      say(b.outline.length?'已按标题分段，可在目录中校正':'未发现可用标题，可在目录中手动添加')
    }catch(e){if(epoch===generation)say('标题分析中断，请使用手动目录')}
  }
  let observer
  function position(){
    const top=view.getBoundingClientRect().top
    let lo=0,hi=view.children.length-1
    while(lo<hi){
      const m=(lo+hi)>>1
      if(view.children[m].getBoundingClientRect().bottom<top+3)lo=m+1;else hi=m
    }
    const a=view.children[lo]
    if(!a)return {n:page,y:0}
    const r=a.getBoundingClientRect()
    return {n:+a.dataset.n,y:clamp((top-r.top)/r.height,0,.999)}
  }
  async function remember(){
    if(!book||!view.children.length)return
    Object.assign(book,position());await save(book)
  }
  function bar(){
    $('num').textContent=(page+1)+' / '+book.count
    $('prev').disabled=!page;$('next').disabled=page>=book.count-1
  }
  view.onscroll=()=>{
    if(!book||!view.children.length)return
    page=position().n;bar()
    clearTimeout(saveTimer);saveTimer=setTimeout(safely(remember),400)
  }
  function mark(a,rect){
    const box=el(a,'div','','mark')
    const [x,y,w,h]=rect
    Object.assign(box.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'})
    return box
  }
  async function render(a,id){
    if(a.paint)return a.paint
    a.paint=(async()=>{
      const n=+a.dataset.n
      const data=await call('page',{n,width:Math.ceil(a.clientWidth*Math.min(3,devicePixelRatio||2))})
      if(id!==paintId||!a.isConnected)return
      const before=a.clientHeight,above=a.getBoundingClientRect().bottom<=view.getBoundingClientRect().top
      a.style.height=a.clientWidth*data.h/data.w+'px'
      if(above)view.scrollTop+=a.clientHeight-before
      const c=el(a,'canvas');c.width=data.w;c.height=data.h
      c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.pixels),data.w,data.h),0,0)
      const layer=el(a,'div','','layer')
      for(const [ch,x,y,w,h] of data.letters){
        if(ch==='\n'){layer.append(document.createElement('br'));continue}
        if(x<0||x>1||y<0||y>1)continue
        const span=el(layer,'span',ch)
        span.style.cssText='left:'+x*100+'%;top:'+y*100+'%;font-size:'+Math.max(2,h*a.clientHeight)+'px;width:'+Math.max(1,w*a.clientWidth)+'px;height:'+Math.max(2,h*a.clientHeight)+'px'
      }
      if(target&&n>=target.n&&n<=target.end){
        const boxes=target.rects?.filter(r=>r[0]===n)||[]
        if(boxes.length)boxes.forEach(r=>mark(a,r.slice(1)))
        else if(!target.rects?.length){
          const start=n===target.n?target.y:0
          mark(a,[0,start,1,Math.max(.005,(n===target.end?target.bottom:1)-start)])
        }
      }
    })()
    return a.paint
  }
  async function layout(pos){
    const id=++paintId
    view.style.touchAction=continuous||zoom>1?'auto':'pan-y'
    observer?.disconnect();view.replaceChildren();view.scrollLeft=0
    page=clamp(pos.n,0,book.count-1);bar()
    const width=Math.max(1,Math.floor(view.clientWidth*zoom))
    const frag=document.createDocumentFragment()
    const a0=continuous?0:page,a1=continuous?book.count:page+1
    for(let i=a0;i<a1;i++){
      const a=el(frag,'div','','page');a.dataset.n=i
      a.style.cssText='width:'+width+'px;height:'+Math.round(width*1.41)+'px'
    }
    view.append(frag)
    const a=view.children[page-a0]
    view.scrollTop=a.offsetTop
    await render(a,id)
    if(id!==paintId)return
    view.scrollTop=a.offsetTop+a.clientHeight*(pos.y||0)
    observer=new IntersectionObserver(entries=>{
      if(id!==paintId)return
      for(const e of entries){
        const node=e.target
        if(e.isIntersecting)render(node,id).catch(err=>{if(err.message)say(err.message)})
        else if(node.children.length&&Math.abs(+node.dataset.n-page)>1&&!((root.getSelection?.()||window.getSelection())?.containsNode(node,true))){
          node.replaceChildren();node.paint=null
        }
      }
    },{root:view,rootMargin:'350px 0px'})
    for(const node of view.children)observer.observe(node)
  }
  function jump(pos){
    closeSheet();mode='';view.classList.remove('draw');say('')
    return layout(pos)
  }
  const turn=delta=>{if(book&&page+delta>=0&&page+delta<book.count)return jump({n:page+delta})}
  $('next').onclick=safely(()=>turn(1));$('prev').onclick=safely(()=>turn(-1))
  $('num').onclick=()=>{panel('跳至指定页');const number=field('页码',page+1,'number')
    button(sheet,'前往',()=>jump({n:clamp(Math.round(+number.value||1),1,book.count)-1}),'primary')}
  function sorted(){return book.outline.slice().sort((a,b)=>a.n-b.n||a.y-b.y||a.level-b.level)}
  function editTitle(item){
    panel(item?'校正标题':'添加章节起点')
    const title=field('标题',item?.title||'')
    const level=field('层级（1 为章，2 为节）',(item?.level||0)+1,'number')
    const pos=item||position()
    const num=field('起始页',pos.n+1,'number'),percent=field('起始位置（距页顶百分比）',Math.round(pos.y*1000)/10,'number')
    const r=el(sheet,'div','','row')
    button(r,'保存标题',async()=>{
      if(!title.value.trim()){title.focus();return}
      const t={title:title.value.trim(),level:clamp(Math.round(+level.value||1),1,24)-1,n:clamp(Math.round(+num.value||1),1,book.count)-1,y:clamp(+percent.value/100,0,.999),from:'手动'}
      if(item)Object.assign(item,t);else book.outline.push(t)
      await save(book);toc()
    },'primary')
    if(item)button(r,'移除此标题',async()=>{book.outline=book.outline.filter(x=>x!==item);await save(book);toc()},'danger')
  }
  function toc(){
    panel('章节目录')
    button(sheet,'＋ 手动设置章节起点',()=>editTitle())
    el(sheet,'small','章节延续到下一个同级或更高级标题。标题识别结果可校正。')
    const outline=sorted(), stack=[]
    const stars=outline.filter(t=>t.star)
    if(stars.length){
      el(sheet,'small','已收藏章节')
      for(const t of stars)button(sheet,'★ '+t.title,()=>{target=null;return jump(t)})
    }
    for(const [i,t] of outline.entries()){
      while(stack.length&&stack[stack.length-1].level>=t.level)stack.pop()
      const group=el(stack[stack.length-1]?.box||sheet,'details')
      group.style.marginLeft=stack.length?'9px':'0'
      let end
      for(let j=i+1;j<outline.length;j++){
        const x=outline[j]
        if(x.level<=t.level&&(x.n>t.n||x.y>t.y)){end=x;break}
      }
      const same=end&&end.n===t.n
      const last=end?(same||end.y>.0001?end.n:end.n-1):book.count-1
      const part={n:t.n,y:t.y,end:last,bottom:end&&last===end.n?end.y:1,title:t.title,category:t.level?'整节':'整章'}
      const summary=el(group,'summary',t.title+' · '+(t.n+1))
      summary.style.cssText='padding:12px 0;border-bottom:1px solid var(--edge)'
      group.open=page>=t.n&&page<=last
      const r=el(group,'div','','row')
      button(r,t.star?'取消收藏':'收藏',async()=>{t.star=!t.star;await save(book);toc()})
      button(r,'阅读',()=>{target=part;return jump(t)})
      button(r,part.category+'入库',()=>editNote(book,part,false),'primary')
      button(r,'校正',()=>editTitle(t))
      el(group,'small',range(part)+' · '+t.from)
      stack.push({level:t.level,box:group})
    }
  }
  $('toc').onclick=toc
  function editNote(b,item,edit){
    panel(edit?'编辑摘录':'加入知识库')
    el(sheet,'small',b.name+' · '+range(item))
    if(item.text)el(sheet,'div',item.text).style.whiteSpace='pre-wrap'
    const title=field('标题',item.title)
    const category=field('分类',item.category)
    const tags=field('关联指标（例如 Hb、SF、TSAT）',item.tags||'')
    const note=field('个人批注',item.note||'','textarea')
    el(sheet,'small','只保存原文位置和所选片段，供查阅，不生成治疗规则。')
    button(sheet,'保存到知识库',async()=>{
      if(!title.value.trim()){title.focus();return}
      const saved={...item,title:title.value.trim(),category:category.value,tags:tags.value,note:note.value}
      const notes=edit?b.notes.map(x=>x===item?saved:x):[...b.notes,saved]
      await save({...b,notes});b.notes=notes
      closeSheet();refreshLinks()
      if(book){target=saved;await layout(saved)}else list(true)
      say('已保存到知识库')
    },'primary')
  }
  function fragment(rects,text=''){
    const n=rects[0][0],end=rects[rects.length-1][0]
    const y=rects[0][2],last=rects[rects.length-1]
    const title=sorted().filter(t=>t.n<n||(t.n===n&&t.y<=y+.01)).pop()?.title
    editNote(book,{n,end,y,bottom:last[2]+last[4],rects,text,title:title||text.slice(0,36)||'第 '+(n+1)+' 页摘录',category:text?'文字摘录':'原文区域'},false)
  }
  function capture(){
    const selection=root.getSelection?.()||window.getSelection()
    if(!selection?.rangeCount||selection.isCollapsed||!view.contains(selection.anchorNode))return false
    const range=selection.getRangeAt(0),rects=[]
    for(const layer of view.querySelectorAll('.layer')){
      if(!range.intersectsNode(layer))continue
      const p=layer.parentNode,r=p.getBoundingClientRect()
      for(const span of layer.querySelectorAll('span')){
        if(!range.intersectsNode(span))continue
        const box=span.getBoundingClientRect()
        rects.push([+p.dataset.n,(box.left-r.left)/r.width,(box.top-r.top)/r.height,box.width/r.width,box.height/r.height])
      }
    }
    if(!rects.length)return false
    fragment(rects,selection.toString());return true
  }
  $('clip').onpointerdown=e=>e.preventDefault()
  // Retain touch selection even if Android collapses it before the click.
  $('clip').addEventListener('touchstart',event=>{
    if(capture())event.preventDefault()
  },{passive:false})
  $('clip').onclick=()=>{
    if(capture())return
    panel('摘录原文')
    el(sheet,'small','长按原文拖动选字，再点「摘录」。扫描页可框选，保持原图。')
    const r=el(sheet,'div','','row')
    button(r,'框选区域',()=>{closeSheet();mode='rect';view.classList.add('draw');say('在页面上拖出矩形，再次点摘录可取消')},'primary')
    button(r,'整页入库',()=>fragment([[page,0,0,1,1]]))
    button(r,'章节入库',toc)
    button(r,'取消框选',()=>{mode='';view.classList.remove('draw');closeSheet();say('')})
  }
  let drag,pinch
  function rectangle(e){
    const {a,x,y}=drag,r=a.getBoundingClientRect()
    const X=clamp(e.clientX-r.left,0,r.width),Y=clamp(e.clientY-r.top,0,r.height)
    return [Math.min(x,X)/r.width,Math.min(y,Y)/r.height,Math.abs(X-x)/r.width,Math.abs(Y-y)/r.height]
  }
  view.onpointerdown=e=>{
    const a=e.target.closest('.page')
    if(!a||!e.isPrimary)return
    const r=a.getBoundingClientRect()
    drag={a,x:e.clientX-r.left,y:e.clientY-r.top,clientX:e.clientX,clientY:e.clientY,time:Date.now()}
    if(mode){e.preventDefault();view.setPointerCapture(e.pointerId)}
  }
  view.onpointermove=e=>{
    if(!mode||!drag)return
    drag.box?.remove();drag.box=mark(drag.a,rectangle(e))
  }
  view.onpointercancel=()=>{drag?.box?.remove();drag=null}
  view.onpointerup=safely(async e=>{
    if(!drag)return
    if(mode){
      const rect=rectangle(e);drag.box?.remove()
      if(rect[2]>.005&&rect[3]>.005){
        mode='';view.classList.remove('draw');say('');fragment([[+drag.a.dataset.n,...rect]])
      }
    }else if(!continuous&&zoom===1&&Date.now()-drag.time<550&&Math.abs(e.clientX-drag.clientX)>55&&Math.abs(e.clientY-drag.clientY)<40){
      await turn(e.clientX<drag.clientX?1:-1)
    }
    drag=null
  })
  const distance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)
  view.addEventListener('touchstart',e=>{if(e.touches.length===2&&!mode){pinch={d:distance(e.touches),z:zoom,pos:position()};drag=null}},{passive:true})
  view.addEventListener('touchmove',e=>{
    if(!pinch||e.touches.length!==2)return
    e.preventDefault();zoom=clamp(pinch.z*distance(e.touches)/pinch.d,1,4)
    view.style.transform='scale('+zoom/pinch.z+')'
  },{passive:false})
  view.addEventListener('touchend',safely(async()=>{
    if(!pinch)return
    const p=pinch.pos;pinch=null;view.style.transform='';await layout(p)
  }))
  $('more').onclick=()=>{
    panel('阅读设置')
    const row=el(sheet,'div','','row')
    button(row,continuous?'左右翻页':'上下滚动',()=>{
      continuous=!continuous;view.style.touchAction=continuous?'auto':'pan-y'
      return jump(position())
    })
    button(row,'适应宽度',()=>{zoom=1;return jump(position())})
    button(row,'放大',()=>{zoom=Math.min(4,zoom+.5);return jump(position())})
    button(row,'全屏',()=>{closeSheet();screen.classList.add('full')})
    button(row,'添加标题',()=>editTitle())
    button(row,'查看知识摘录',()=>enter(true))
    button(row,'取消定位高亮',()=>{target=null;return jump(position())})
  }
  $('resume').onclick=()=>screen.classList.remove('full')
  $('night').onclick=()=>{$('night').textContent=screen.classList.toggle('dark')?'日间':'夜读'}
  function back(){
    if(!opened)return false
    if(!sheet.hidden)closeSheet()
    else if(screen.classList.contains('full'))screen.classList.remove('full')
    else if(book)safely(()=>enter())()
    else {stop();screen.hidden=true;opened=false}
    return true
  }
  $('back').onclick=back
  window.addEventListener('resize',()=>{if(book)safely(()=>layout(position()))()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&book)safely(remember)()})
  function refreshLinks(){
    for(const node of document.querySelectorAll('[data-pdf-links]')){
      node.replaceChildren()
      button(node,'医学文库 · 知识摘录',()=>enter(true))
      const keys=node.dataset.pdfLinks.split('|').filter(Boolean)
      for(const b of books)for(const i of b.notes){
        const tags=i.tags.toLowerCase().split(/[，、,;；\s]+/)
        if(keys.some(k=>tags.includes(k))){
          const btn=button(node,i.title+' · '+range(i),async()=>{await enter(true);await open(books.find(x=>x.id===b.id),null,i)})
          btn.style.cssText='display:block;margin:6px 0;white-space:normal;overflow-wrap:anywhere'
        }
      }
    }
  }
  const groups=[['血红蛋白','hb','hgb'],['sf','fer','铁蛋白','ferritin'],['tsat','转铁蛋白饱和度'],['血钾','k'],['血磷','p'],['血钙','ca'],['ipth','pth','甲状旁腺激素'],['alb','白蛋白'],['ktv','kt/v']]
  window.PdfLibrary={back,link(node,rows){
    const keys=rows.filter(r=>r.value!=null&&!['','—'].includes(String(r.value).trim())).flatMap(r=>{
      const k=String(r.key||r.name||'').toLowerCase().trim()
      return groups.find(g=>g.includes(k))||[k]
    })
    node.dataset.pdfLinks=keys.join('|');refreshLinks()
  }}
  $('screen').addEventListener('keydown',e=>{if(e.key==='Escape')back()})
  document.getElementById('pdfLibrary').onclick=safely(()=>enter())
  ready().then(refreshLinks).catch(()=>{})
})()
