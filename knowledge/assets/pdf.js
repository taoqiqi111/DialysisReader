// Local, read-only PDF viewer. Notes share the original file via its document ID.
(() => {
  const host=document.createElement('div')
  document.body.append(host)
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  *,*::before,*::after{box-sizing:border-box;-webkit-tap-highlight-color:transparent} [hidden]{display:none!important}
  #screen{--bg:#DCEAF8;--paper:rgba(255,255,255,.74);--surface-2:rgba(244,249,255,.68);--ink:#0A1C2E;--dim:#3C5873;--accent:#0A66C2;--accent-2:#1D8CF8;--accent-soft:rgba(10,102,194,.12);--edge:rgba(255,255,255,.76);--glass:rgba(255,255,255,.64);--glass-strong:rgba(255,255,255,.86);--rim:rgba(255,255,255,.96);--shadow:0 3px 8px rgba(10,36,72,.06),0 18px 36px -14px rgba(10,56,112,.16),inset 0 1px 0 var(--rim);
    font:14px/1.55 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Noto Sans SC",system-ui,sans-serif;-webkit-font-smoothing:antialiased;position:fixed;inset:0;z-index:2147483640;display:flex;flex-direction:column;background:var(--bg);background-image:radial-gradient(at 8% 6%,rgba(29,140,248,.42) 0px,transparent 46%),radial-gradient(at 92% 10%,rgba(0,196,180,.36) 0px,transparent 44%),radial-gradient(at 85% 78%,rgba(124,92,255,.24) 0px,transparent 48%),radial-gradient(at 12% 86%,rgba(56,189,248,.32) 0px,transparent 48%);color:var(--ink);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);text-align:left}
  @media(prefers-color-scheme:dark){#screen{--bg:#050B14;--paper:rgba(16,28,46,.70);--surface-2:rgba(22,38,60,.64);--ink:#F0F6FF;--dim:#9FB8D4;--accent:#45A5FF;--accent-2:#72BEFF;--accent-soft:rgba(69,165,255,.18);--edge:rgba(148,200,255,.16);--glass:rgba(12,22,36,.66);--glass-strong:rgba(20,36,58,.84);--rim:rgba(255,255,255,.20);--shadow:0 3px 10px rgba(0,0,0,.40),0 18px 40px -14px rgba(0,0,0,.62),inset 0 1px 0 var(--rim);background-image:radial-gradient(at 8% 6%,rgba(29,140,248,.38) 0px,transparent 46%),radial-gradient(at 92% 14%,rgba(0,196,180,.30) 0px,transparent 46%),radial-gradient(at 82% 84%,rgba(116,86,255,.26) 0px,transparent 50%)}}
  #screen.dark{--bg:#050B14;--paper:rgba(16,28,46,.70);--surface-2:rgba(22,38,60,.64);--ink:#F0F6FF;--dim:#9FB8D4;--accent:#45A5FF;--accent-2:#72BEFF;--accent-soft:rgba(69,165,255,.18);--edge:rgba(148,200,255,.16);--glass:rgba(12,22,36,.66);--glass-strong:rgba(20,36,58,.84);--rim:rgba(255,255,255,.20);--shadow:0 3px 10px rgba(0,0,0,.40),0 18px 40px -14px rgba(0,0,0,.62),inset 0 1px 0 var(--rim);background-image:radial-gradient(at 8% 6%,rgba(29,140,248,.38) 0px,transparent 46%),radial-gradient(at 92% 14%,rgba(0,196,180,.30) 0px,transparent 46%),radial-gradient(at 82% 84%,rgba(116,86,255,.26) 0px,transparent 50%)}
  .dark canvas{filter:invert(.90) hue-rotate(180deg)}
  header,footer,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  header,footer{background:var(--glass);backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);padding:10px 12px;flex:none}
  header{border-bottom:1px solid var(--edge)}footer{justify-content:center;border-top:1px solid var(--edge);padding-bottom:max(10px,env(safe-area-inset-bottom))}
  strong{flex:1;min-width:0;font-size:15px;font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:-.01em}
  input,button,textarea,select{font:inherit;color:var(--ink);background:var(--surface-2);border:none;border-radius:12px;padding:9px 12px;min-width:0;max-width:100%;outline:none}
  input,textarea,select{width:100%;margin:6px 0;border:1px solid var(--edge)}
  input:focus,textarea:focus,select:focus{border-color:var(--accent);background:var(--paper);box-shadow:0 0 0 3px var(--accent-soft)}
  button{cursor:pointer;font-size:13px;font-weight:600;color:var(--accent);background:var(--accent-soft);min-height:38px;transition:transform 100ms ease,opacity 150ms ease}
  button:active{transform:scale(.97)}
  .primary{background:linear-gradient(180deg,var(--accent-2),var(--accent));color:#fff;box-shadow:0 6px 16px -6px rgba(27,94,117,.45)}button:disabled{opacity:.40;cursor:default}
  .scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 14px 96px}
  #shelfNav{position:fixed;left:12px;right:12px;max-width:696px;margin:0 auto;bottom:max(10px,env(safe-area-inset-bottom));z-index:4;background:var(--glass);backdrop-filter:blur(28px) saturate(210%);-webkit-backdrop-filter:blur(28px) saturate(210%);border:1px solid var(--edge);border-radius:999px;box-shadow:0 12px 32px -10px rgba(10,34,68,.24),inset 0 1px 0 var(--rim);padding:5px;display:flex;gap:2px;justify-content:space-between}
  #shelfNav button{flex:1;min-width:0;min-height:48px;background:transparent;border:1px solid transparent;border-radius:999px;color:var(--dim);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10.5px;font-weight:600;padding:4px 2px;white-space:nowrap}
  #shelfNav button.active{color:var(--accent);background:var(--glass-strong);border-color:var(--edge);box-shadow:0 4px 12px -4px rgba(10,36,72,.16),inset 0 1px 0 var(--rim)}
  .card{padding:15px;border:1px solid var(--edge);border-radius:20px;background:var(--paper);box-shadow:var(--shadow);margin:10px auto;overflow-wrap:anywhere;max-width:760px}
  small{display:block;color:var(--dim);font-size:12px;margin:4px 0}
  #reader{width:100%;min-width:0;overflow:hidden;flex:1;display:flex;flex-direction:column;min-height:0}
  #viewport{width:100%;min-width:0;min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;position:relative;padding:8px 0}
  #screen{min-width:0;overflow:hidden}
  #screen header{flex-wrap:nowrap}
  #screen header button{flex:none}
  #reader footer{flex-wrap:nowrap;gap:clamp(2px,1.5vw,8px);padding-inline:6px}
  #reader footer button{padding-inline:clamp(4px,2.1vw,12px);white-space:nowrap}
  #num{font-variant-numeric:tabular-nums}
  .page{position:relative;margin:0 auto 10px;background:white;border-radius:6px;box-shadow:0 4px 14px rgba(18,36,46,.12);overflow:hidden}
  .page canvas,.layer,.mark{position:absolute;inset:0;width:100%;height:100%}
  .layer{user-select:text;-webkit-user-select:text;color:transparent;line-height:1;cursor:text}
  .layer span{position:absolute;white-space:pre;transform-origin:left top}
  .layer span::selection{background:rgba(27,94,117,.30);color:transparent}
  .mark{pointer-events:none;background:rgba(255,190,37,.24);border:1.5px solid #D69416;border-radius:3px}
  #viewport.draw{touch-action:none}#viewport.draw .layer{user-select:none;-webkit-user-select:none}
  #sheet{position:absolute;bottom:0;inset-inline:0;background:var(--paper);max-height:86%;padding:10px 16px max(22px,env(safe-area-inset-bottom));border-radius:24px 24px 0 0;overflow:auto;box-shadow:0 -20px 56px rgba(12,28,38,.24);border-top:1px solid var(--edge);z-index:5;overflow-wrap:anywhere}
  #sheet::before{content:"";display:block;width:36px;height:4px;border-radius:99px;background:var(--edge);margin:0 auto 10px}
  #sheet .row{margin-top:8px}
  #message{font-size:12px;font-weight:600;background:var(--glass);color:var(--accent);padding:6px 14px;border-top:1px solid var(--edge)}
  #message:empty{display:none}
  #resume{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));z-index:3;background:var(--glass);backdrop-filter:blur(14px);border:1px solid var(--edge);border-radius:99px;padding:7px 14px;box-shadow:var(--shadow)}
  #screen.full header,#screen.full footer,#screen.full #message{display:none}
  #screen:not(.full) #resume{display:none}
  .danger{color:#BD2E2E;background:rgba(189,46,46,.10)} .stretch{flex:1;text-align:left}
  #back,#night{border-radius:99px;padding:7px 13px;min-height:34px}
  footer button{border-radius:99px;padding:7px 12px;min-height:36px}
  #reflowBar{display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 12px;background:var(--glass);backdrop-filter:blur(16px);border-bottom:1px solid var(--edge);flex:none}
  #reflowBar button{border-radius:99px;padding:4px 12px;min-height:30px;font-size:12.5px;width:auto}
  #reflowSize{font-size:12px;font-weight:700;color:var(--dim);min-width:38px;text-align:center;font-variant-numeric:tabular-nums}
  .reflow-page{max-width:720px;margin:0 auto 14px;padding:18px 18px 22px;background:var(--paper);border-radius:16px;border:1px solid var(--edge);box-shadow:var(--shadow);color:var(--ink);user-select:text;-webkit-user-select:text;word-break:break-word}
  .reflow-page h3{font-size:1.18em;font-weight:700;line-height:1.45;margin:14px 0 8px;color:var(--ink)}
  .reflow-page h3:first-child{margin-top:0}
  .reflow-page p{margin:0 0 .85em;line-height:1.78;text-align:justify;color:var(--ink)}
  .reflow-page p:last-child{margin-bottom:0}
  .reflow-tag{display:inline-block;font-size:11px;font-weight:600;color:var(--dim);background:var(--surface-2);border-radius:99px;padding:2px 9px;margin-bottom:10px}
  .reflow-note{font-size:12px;color:var(--dim);padding:6px 10px;background:var(--surface-2);border-radius:10px;margin-bottom:10px}
  .dark .reflow-page canvas{filter:invert(.90) hue-rotate(180deg)}
  #screen.full #reflowBar{display:none}
  .smart{position:relative;overflow-wrap:anywhere}
  .smart .region{position:relative;margin:0 0 .65em}
  .smart .region canvas{width:100%;height:auto;display:block}
  .smart .region.heading{text-align:center;line-height:1.45;font-size:1.24em;margin:.45em 0}
  .smart .region.abstract{padding:12px;background:var(--accent-soft);border-radius:12px;text-align:left}
  .smart .region.left,.smart .region.right,.smart .region.image{overflow:hidden}
  #reflowBar{flex-wrap:wrap;gap:5px}
  #reflowBar button{padding-inline:9px}
  #screen.dark .smart canvas{filter:invert(.9) hue-rotate(180deg)}
  </style>
  <div id="screen" hidden>
  <header><button id="back">‹ 返回</button><strong id="name">医学文库</strong><button id="fit" hidden>适宽</button><button id="night">夜读</button></header>
  <div id="shelf" class="scroll"><div class="row"><button class="primary" id="import">＋ 导入 PDF</button><button id="notes">知识摘录</button></div>
  <input type="file" accept="application/pdf" id="pick" hidden>
  <input type="search" id="query" placeholder="搜索文献名称"><div id="list"></div>
  <nav id="shelfNav">
    <button data-go="home"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span>首页</span></button>
    <button data-go="patients"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="9" cy="8" r="3.5"/><path d="M3 19c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><path d="M16 7.5a3 3 0 0 1 0 5.5"/><path d="M19 19c0-2.4-1.5-4.3-3.8-5"/></svg><span>患者</span></button>
    <button class="active" data-go="library"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M9 8h6M9 11.5h4"/></svg><span>医学文库</span></button>
    <button data-go="ref"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 12h14l-1.8 6.8a2 2 0 0 1-1.9 1.5H8.7a2 2 0 0 1-1.9-1.5Z"/><path d="M12 7v10M9 12h6"/><path d="M14 4l3 4"/></svg><span>药品检验</span></button>
  </nav>
  </div>
  <div id="reader" hidden>
  <div id="reflowBar" hidden><b id="readKind"></b><button id="rfMinus">A-</button><span id="reflowSize">17px</span><button id="rfPlus">A+</button><button id="rfExit" class="primary">原版排版</button></div>
  <div id="viewport"></div>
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
  let db,worker,book,books=[],serial=0,generation=0,paintId=0,page=0,zoom=1,continuous=true,smart=true,reflow=true,fontSize=17,mode='',target,saveTimer,opened=false
  try{const saved=Number(localStorage.getItem('dialysis.pdf.fontSize'));if(saved>=13&&saved<=28)fontSize=saved}catch{}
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
    resetScale();$('fit').hidden=true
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
      smart=!item;reflow=smart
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
  const ratioCSS=CSS.supports('aspect-ratio','1 / 1')
  let observer,layoutWidth=0,resizeFrame=0
  function clearPinch(){
    pinch=null
    view.style.transform=''
  }
  function resetScale(){
    clearPinch()
    zoom=1
    view.scrollLeft=0
  }
  function fitPage(){
    const pos=pinch?.pos||position()
    resetScale()
    reflow=smart=false
    return jump(pos)
  }
  $('fit').onclick=safely(fitPage)
  function position(){
    const top=view.getBoundingClientRect().top
    let lo=0,hi=view.children.length-1
    while(lo<hi){
      const m=(lo+hi)>>1
      if(view.children[m].getBoundingClientRect().bottom<top+3)lo=m+1;else hi=m
    }
    const a=view.children[lo]
    if(!a)return {n:page,y:0}
    if(smart){
      const region=Array.from(a.querySelectorAll('.region')).find(t=>t.getBoundingClientRect().bottom>top)
      if(region){
        const r=region.getBoundingClientRect(),[x,y,w,h]=region.sourceBox
        return {n:+a.dataset.n,y:y+h*clamp((top-r.top)/r.height,0,1),column:x+w/2}
      }
    }
    const r=a.getBoundingClientRect()
    return {n:+a.dataset.n,y:clamp((top-r.top)/r.height,0,.999)}
  }
  async function remember(){
    if(!book||!view.children.length)return
    book.column=null;Object.assign(book,position());await save(book)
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
  function buildReflowBlocks(letters){
    const lines=[]
    let cur=[]
    const flushLine=()=>{
      if(!cur.length)return
      const text=cur.map(c=>c[0]).join('').replace(/\s+/g,' ').trim()
      if(text){
        let minX=1,maxX=0,minY=1,maxF=0
        for(const c of cur){if(c[1]<minX)minX=c[1];if(c[1]+c[3]>maxX)maxX=c[1]+c[3];if(c[2]<minY)minY=c[2];if(c[5]>maxF)maxF=c[5]}
        lines.push({text,minX,maxX,minY,maxF})
      }
      cur=[]
    }
    for(const a of letters){
      if(a.length===1){flushLine();continue}
      if(cur.length){
        const prev=cur[cur.length-1]
        // Split across wide horizontal column jump or large vertical jump
        if(Math.abs(a[2]-prev[2])>Math.max(prev[4],a[4],0.008)*1.3||a[1]-prev[1]>0.12)flushLine()
      }
      cur.push(a)
    }
    flushLine()
    if(!lines.length)return []
    const sizes=lines.map(l=>l.maxF).filter(v=>v>0).sort((a,b)=>a-b)
    const normal=sizes[sizes.length>>1]||10
    // Detect two-column layout (common in Chinese medical journals)
    const leftCol=lines.filter(l=>l.maxX<=0.515)
    const rightCol=lines.filter(l=>l.minX>=0.485)
    let ordered=lines
    if(leftCol.length>=3&&rightCol.length>=3){
      const span=lines.filter(l=>l.minX<0.42&&l.maxX>0.58)
      const firstTwoY=Math.min(leftCol[0].minY,rightCol[0].minY)
      const topSpan=span.filter(l=>l.minY<firstTwoY-0.01).sort((a,b)=>a.minY-b.minY)
      const botSpan=span.filter(l=>l.minY>=firstTwoY-0.01).sort((a,b)=>a.minY-b.minY)
      const maxColY=Math.max(leftCol[leftCol.length-1].minY,rightCol[rightCol.length-1].minY)
      const midBot=botSpan.filter(l=>l.minY>maxColY+0.005)
      const midTop=botSpan.filter(l=>l.minY<=maxColY+0.005)
      ordered=[...topSpan,...leftCol.sort((a,b)=>a.minY-b.minY),...rightCol.sort((a,b)=>a.minY-b.minY),...midTop,...midBot]
    }
    const blocks=[]
    let buf=''
    const flushBuf=()=>{if(buf.trim()){blocks.push({t:'p',s:buf.trim()});buf=''}}
    ordered.forEach((l,i)=>{
      const isHead=l.maxF>=normal*1.24&&l.text.length<=68&&!/[。；，]$/.test(l.text)
      if(isHead){flushBuf();blocks.push({t:'h',s:l.text});return}
      const next=ordered[i+1]
      const endP=/[。！？；：”]$/.test(l.text)
      const bigGap=next&&next.minY-l.minY>0.036
      const needSpace=buf&&/[A-Za-z0-9]$/.test(buf)&&/^[A-Za-z0-9]/.test(l.text)
      buf+=(needSpace?' ':'')+l.text
      if(endP&&(l.maxX-l.minX<0.38||bigGap)||bigGap||/^(【|［|摘要|关键词|Abstract|Key\s*words|DOI|收稿日期|引用本文|通信作者)/i.test(next?.text||''))flushBuf()
    })
    flushBuf()
    return blocks
  }
  function paintPixels(c,data){
    const ctx=c.getContext('2d')
    ctx.putImageData(new ImageData(new Uint8ClampedArray(data.pixels),data.w,data.h),0,0)
    ctx.textBaseline='top'
    for(const [ch,x,y,w,h,,missing] of data.letters){
      if(!missing||!ch.trim())continue
      ctx.font=Math.max(1,h*data.h)+'px serif'
      ctx.fillText(ch,x*data.w,y*data.h,Math.max(1,w*data.w))
    }
  }
  function smartPage(a,n,data){
    const source=document.createElement('canvas')
    source.width=data.w;source.height=data.h
    paintPixels(source,data)
    el(a,'span','第 '+(n+1)+' 页 · 智能阅读','reflow-tag')
    for(const block of data.plan){
      const [x,y,w,h]=block.box
      const group=el(a,block.lines?(block.type==='heading'?'h3':'p'):'div','','region '+block.type)
      group.sourceBox=block.box
      if(block.lines){
        let previous=''
        for(const ids of block.lines){
          for(const i of ids){
            const [ch,cx,cy,cw,cht]=data.letters[i]
            if(i===ids[0]&&/[a-zA-Z0-9]$/.test(previous)&&/^[a-zA-Z0-9]/.test(ch))group.append(' ')
            const span=el(group,'span',ch)
            span.pdfRect=[n,cx,cy,cw,cht]
            previous=ch
          }
        }
      }else{
        const canvas=el(group,'canvas')
        canvas.width=Math.max(1,Math.round(data.w*w));canvas.height=Math.max(1,Math.round(data.h*h))
        canvas.getContext('2d').drawImage(source,x*data.w,y*data.h,w*data.w,h*data.h,0,0,canvas.width,canvas.height)
        const overlay=el(group,'div','','layer')
        const regionHeight=group.clientHeight
        for(const [ch,cx,cy,cw,cht,,missing] of data.letters){
          if(ch==='\n'||cx+cw/2<x||cx+cw/2>=x+w||cy+cht/2<y||cy+cht/2>=y+h)continue
          const span=el(overlay,'span',ch)
          span.pdfRect=[n,cx,cy,cw,cht]
          span.style.cssText='left:'+(cx-x)/w*100+'%;top:'+(cy-y)/h*100+'%;width:'+cw/w*100+'%;height:'+cht/h*100+'%;font-size:'+Math.max(3,cht/h*regionHeight)+'px'
        }
        if(block.type==='image'){
          group.ondblclick=()=>{target=null;setReading('original',{n,y})}
        }
      }
    }
    source.width=source.height=0
  }
  function smartOffset(a,pos){
    const items=Array.from(a.querySelectorAll('.region'))
    const item=items.find(b=>{
      const [x,y,w,h]=b.sourceBox
      return pos.y>=y&&pos.y<y+h&&(pos.column==null||pos.column>=x&&pos.column<x+w)
    })||items.find(b=>b.sourceBox[1]>=pos.y)
    if(!item||!pos.y)return pos.y||0
    const [,y,,h]=item.sourceBox
    return (item.offsetTop+item.offsetHeight*clamp((pos.y-y)/h,0,1))/a.clientHeight
  }
  function setReading(kind,pos=position()){
    clearPinch();zoom=1;target=null
    smart=kind==='smart';reflow=smart||kind==='text'
    return jump(pos)
  }
  async function render(a,id){
    if(a.paint)return a.paint
    a.paint=(async()=>{
      const n=+a.dataset.n
      const reqW=smart?Math.min(2400,Math.max(1200,Math.round(a.clientWidth*4))):reflow?640:Math.ceil(a.clientWidth*Math.min(3,devicePixelRatio||2))
      const cached=smart?book.smartV1?.[n]:undefined
      const data=await call('page',{n,width:reqW,hybrid:smart,cached})
      if(id!==paintId||!a.isConnected)return
      if(reflow){
        const oldHeight=a.clientHeight,above=a.getBoundingClientRect().bottom<=view.getBoundingClientRect().top
        a.style.height='auto'
        if(smart){
          // Cache geometry and glyph indices only. The PDF remains authoritative.
          if(!book.smartV1)book.smartV1={}
          if(!cached||cached.w!==data.w){
            const plans=book.smartV1
            if(Object.keys(plans).length>=64)delete plans[Object.keys(plans)[0]]
            plans[n]={w:data.w,h:data.h,length:data.letters.length,plan:data.plan}
          }
          smartPage(a,n,data)
          if(above)view.scrollTop+=a.clientHeight-oldHeight
          return
        }
        a.style.fontSize=fontSize+'px'
        el(a,'span','第 '+(n+1)+' 页 · 重排阅读','reflow-tag')
        const blocks=buildReflowBlocks(data.letters||[])
        if(blocks.length){
          for(const b of blocks)el(a,b.t==='h'?'h3':'p',b.s)
        }else{
          el(a,'div','本页无内嵌文字层，已自动显示原版页面','reflow-note')
          const c=el(a,'canvas');c.width=data.w;c.height=data.h
          c.style.cssText='width:100%;height:auto;display:block;border-radius:8px'
          paintPixels(c,data)
        }
        return
      }
      const before=a.clientHeight,above=a.getBoundingClientRect().bottom<=view.getBoundingClientRect().top
      a.style.aspectRatio=data.w+' / '+data.h
      if(!ratioCSS)a.style.height=a.clientWidth*data.h/data.w+'px'
      if(above)view.scrollTop+=a.clientHeight-before
      const c=el(a,'canvas');c.width=data.w;c.height=data.h
      paintPixels(c,data)
      if(data.letters&&data.letters.length){
        let lx=1,rx=0
        for(const [ch,x,y,w] of data.letters){
          if(ch==='\n'||ch===' '||x<0||x>1)continue
          if(x<lx)lx=x
          if(x+w>rx)rx=x+w
        }
        if(rx>lx+0.25)a.dataset.bounds=lx.toFixed(4)+','+rx.toFixed(4)
      }
      if(!a.dataset.bounds&&data.w>0&&data.h>0){
        const px=new Uint8ClampedArray(data.pixels),step=Math.max(1,Math.floor(data.h/120))
        let lx=data.w,rx=0
        for(let y=0;y<data.h;y+=step){
          const row=y*data.w*4
          for(let x=0;x<data.w;x+=2){
            const i=row+x*4
            if(px[i]<242||px[i+1]<242||px[i+2]<242){if(x<lx)lx=x;if(x>rx)rx=x}
          }
        }
        if(rx>lx+data.w*0.25)a.dataset.bounds=(lx/data.w).toFixed(4)+','+(rx/data.w).toFixed(4)
      }
      const layer=el(a,'div','','layer')
      const layerHeight=a.clientHeight,layerWidth=a.clientWidth
      for(const [ch,x,y,w,h] of data.letters){
        if(ch==='\n'){layer.append(document.createElement('br'));continue}
        if(x<0||x>1||y<0||y>1)continue
        const span=el(layer,'span',ch)
        span.style.cssText='left:'+x*100+'%;top:'+y*100+'%;font-size:'+Math.max(2,h*layerHeight)+'px;width:'+Math.max(1,w*layerWidth)+'px;height:'+Math.max(2,h*layerHeight)+'px'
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
    $('reflowBar').hidden=!reflow
    $('readKind').textContent=smart?'智能阅读':'文字重排'
    $('fit').textContent=!reflow&&zoom===1?'智能':'适宽'
    $('fit').onclick=safely(()=>!reflow&&zoom===1?setReading('smart'):fitPage())
    $('reflowSize').textContent=fontSize+'px'
    view.style.padding=reflow?'10px 10px 24px':'8px 0'
    view.style.touchAction=reflow||continuous||zoom>1?'auto':'pan-y'
    observer?.disconnect();view.replaceChildren();view.scrollLeft=0
    page=clamp(pos.n,0,book.count-1);bar()
    layoutWidth=view.clientWidth
    $('fit').hidden=false
    // Relative sizing keeps both page edges visible even between WebView layout passes.
    const pageWidth=(zoom*100)+'%'
    const shape=ratioCSS?'aspect-ratio:100 / 141':'height:'+Math.round(layoutWidth*zoom*1.41)+'px'
    const frag=document.createDocumentFragment()
    const a0=continuous?0:page,a1=continuous?book.count:page+1
    for(let i=a0;i<a1;i++){
      const a=el(frag,'div','',smart?'reflow-page smart':reflow?'reflow-page':'page');a.dataset.n=i
      a.style.cssText=reflow?'min-height:140px;font-size:'+fontSize+'px':'width:'+pageWidth+';'+shape
    }
    view.append(frag)
    const a=view.children[page-a0]
    view.scrollTop=a.offsetTop
    await render(a,id)
    if(id!==paintId)return
    view.scrollTop=a.offsetTop+a.clientHeight*(smart?smartOffset(a,pos):pos.y||0)
    observer=new IntersectionObserver(entries=>{
      if(id!==paintId)return
      for(const e of entries){
        const node=e.target
        if(e.isIntersecting)render(node,id).catch(err=>{if(err.message)say(err.message)})
        else if(node.children.length&&Math.abs(+node.dataset.n-page)>1&&!((root.getSelection?.()||window.getSelection())?.containsNode(node,true))){
          if(reflow)node.style.height=node.clientHeight+'px'
          node.replaceChildren();node.paint=null
        }
      }
    },{root:view,rootMargin:'350px 0px'})
    for(const node of view.children)observer.observe(node)
  }
  function setFontSize(delta){
    fontSize=clamp(fontSize+delta,13,28)
    try{localStorage.setItem('dialysis.pdf.fontSize',String(fontSize))}catch{}
    $('reflowSize').textContent=fontSize+'px'
    for(const node of view.children)if(node.classList.contains('reflow-page'))node.style.fontSize=fontSize+'px'
  }
  $('rfMinus').onclick=()=>setFontSize(-2)
  $('rfPlus').onclick=()=>setFontSize(2)
  $('rfExit').onclick=safely(()=>setReading('original'))
  function jump(pos){
    if(target&&target===pos)smart=reflow=false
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
      button(r,'阅读',()=>{target=part;return jump(part)})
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
      if(book){target=saved;smart=reflow=false;await layout(saved)}else list(true)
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
    if(smart){
      for(const span of view.querySelectorAll('.region span')){
        if(span.pdfRect&&range.intersectsNode(span))rects.push(span.pdfRect)
      }
      if(!rects.length)return false
      fragment(rects,selection.toString());return true
    }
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
    button(r,'框选区域',async()=>{closeSheet();if(reflow)await setReading('original');mode='rect';view.classList.add('draw');say('在页面上拖出矩形，再次点摘录可取消')},'primary')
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
    const a=e.target.closest('.page,.reflow-page')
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
  view.addEventListener('touchstart',e=>{
    if(e.touches.length===2&&!mode&&!reflow){
      pinch={d:Math.max(1,distance(e.touches)),z:zoom,pos:position(),scale:zoom}
      drag=null
    }
  },{passive:true})
  view.addEventListener('touchmove',e=>{
    if(!pinch||e.touches.length!==2)return
    e.preventDefault();pinch.scale=clamp(pinch.z*distance(e.touches)/pinch.d,1,4)
    view.style.transform='scale('+pinch.scale/pinch.z+')'
  },{passive:false})
  view.addEventListener('touchend',safely(async()=>{
    if(!pinch)return
    const {pos,z,scale}=pinch
    const center=(view.scrollLeft+view.clientWidth/2)/z
    clearPinch()
    zoom=scale<1.04?1:scale
    await layout(pos)
    if(book&&zoom>1)view.scrollLeft=Math.max(0,center*zoom-view.clientWidth/2)
  }))
  view.addEventListener('touchcancel',clearPinch)
  window.addEventListener('blur',clearPinch)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPinch()})
  async function fitContentWidth(){
    const pos=position()
    view.style.transform=''
    const idx=continuous?pos.n:0
    const cur=view.children[idx]
    let lx=0.04,rx=0.96
    if(cur&&cur.dataset.bounds){
      const [a,b]=cur.dataset.bounds.split(',').map(Number)
      if(Number.isFinite(a)&&Number.isFinite(b)&&b-a>0.25){lx=a;rx=b}
    }
    const pad=0.02
    const span=clamp((rx-lx)+pad*2,0.52,1)
    const nextZoom=clamp(1/span,1,1.9)
    zoom=Number(nextZoom.toFixed(2))
    await layout(pos)
    const centerRatio=clamp((lx+rx)/2,0.3,0.7)
    view.scrollLeft=Math.max(0,Math.round(view.clientWidth*zoom*centerRatio-view.clientWidth/2))
    say('已切白边适宽（'+Math.round(zoom*100)+'%）')
  }
  $('more').onclick=()=>{
    panel('阅读设置')
    const row=el(sheet,'div','','row')
    button(row,'智能阅读',()=>setReading('smart'),smart?'primary':'')
    button(row,'原版排版',()=>setReading('original'),!reflow?'primary':'')
    button(row,'文字重排（调字号）',()=>setReading('text'),reflow&&!smart?'primary':'')
    if(smart)el(sheet,'small','双栏按左、右顺序显示。A− / A+ 调整可换行文字。图表双击可核对原页。')
    button(row,continuous?'左右翻页':'上下滚动',()=>{
      continuous=!continuous;view.style.touchAction=continuous?'auto':'pan-y'
      return jump(position())
    })
    button(row,'切白边放大',async()=>{if(reflow)await setReading('original');closeSheet();return fitContentWidth()})
    button(row,'适应屏幕宽度',fitPage)
    button(row,'缩小',()=>{if(reflow){closeSheet();return setFontSize(-2)}view.style.transform='';zoom=Math.max(1,zoom-.25);return jump(position())})
    button(row,'放大',()=>{if(reflow){closeSheet();return setFontSize(2)}view.style.transform='';zoom=Math.min(4,zoom+.35);return jump(position())})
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
  function widthChanged(){
    if(!book||!view.clientWidth||view.clientWidth===layoutWidth)return
    cancelAnimationFrame(resizeFrame)
    resizeFrame=requestAnimationFrame(safely(async()=>{
      if(!book||!view.clientWidth||view.clientWidth===layoutWidth)return
      const pos=pinch?.pos||position()
      resetScale()
      await layout(pos)
    }))
  }
  // Android split windows and inset changes can resize only the reader.
  if(window.ResizeObserver)new ResizeObserver(widthChanged).observe(view)
  window.addEventListener('resize',widthChanged)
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
  root.querySelectorAll('#shelfNav button').forEach(b=>{
    b.onclick=()=>{
      const tab=b.dataset.go
      if(tab==='library')return
      stop();screen.hidden=true;opened=false
      if(window.DialysisGo)window.DialysisGo(tab)
    }
  })
  document.getElementById('pdfLibrary').onclick=safely(()=>enter())
  ready().then(refreshLinks).catch(()=>{})
})()
