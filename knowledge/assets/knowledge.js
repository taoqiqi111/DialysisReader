'use strict'
window.DialysisKB = (() => {
  const key = 'dialysis.privateKnowledge.1'
  const topics = [
    ['血红蛋白','Hb','HGB','贫血','促红素'],
    ['铁蛋白','TSAT','转铁蛋白饱和度','SF','Fer','Ferritin'],
    ['血钙','血磷','iPTH','甲状旁腺','Ca','P','PTH'],
    ['血钾','高钾','K'], ['白蛋白','Alb'], ['透析充分性','Kt/V','KtV']
  ]
  const panels = new Map()
  const engine = new TraceCDS.Engine()
  const norm = x => String(x || '').normalize('NFKC').replace(/\s/g,'').toLowerCase()
  function group(row) {
    const name = norm(row.key || row.name).replace(/[（(](hb|hgb)[）)]$/, '')
    return topics.findIndex(list => list.some(term => norm(term) === name))
  }
  function hbValue(value, unit) {
    const v = String(value).trim()
    if (!/^\d+(\.\d+)?$/.test(v)) return null
    const scale = new Map([['g/l',1],['g/dl',10]]).get(norm(unit))
    const n = Number(v) * scale
    return Number.isFinite(n) && n >= 0 && n <= 300 ? Number(n.toFixed(6)) : null
  }
  // Review prompts only. No prescriptions, diagnoses or automatic orders.
  engine.register(TraceCDS.defineRule({
    id:'hb.review.v1', severity:'moderate',
    citations:[{source:'KDIGO 2026 · 血透贫血评估流程',identifier:'Appendix Figure 1',accessed:'2026-12-23'}],
    evaluate(ctx) {
      const hb = ctx.lab('hb')
      if (hb.value >= 100) return null
      const urgent = hb.value <= 60
      return ctx.alert({severity:urgent?'high':'moderate',because:[hb],
        message:(urgent?'紧急提示 · 请立即联系医生进行急诊评估，同时核对原单。':'请核对贫血相关检查。')+
          '核查近期失血、血常规、网织红细胞、铁蛋白和 TSAT，由医生评估原因。'})
    }
  }))
  function evaluate(rows) {
    const data = rows.filter(r => r.value != null && !['','—'].includes(String(r.value).trim()))
    const hbs = data.filter(r => group(r) === 0)
    const notes = []
    if (hbs.length > 1) notes.push('多条 Hb 结果，逐条核对日期、身份和单位。')
    for (const r of hbs) {
      const value = hbValue(r.value,r.unit)
      if (value === null) { notes.push('Hb 数字或单位不明确，请立即核对原单。'); continue }
      const result = engine.evaluate({patient:{},labs:[{name:'hb',value,unit:'g/L'}]})
      for (const a of result.alerts) {
        notes.push('Hb '+value+' g/L · '+a.message+'\n'+a.rule_id+' · '+a.fingerprint)
        notes.push('评估参考：'+a.citations[0].source+'。分级阈值为应用演示规则，未经临床验证。')
      }
    }
    if(notes.length) {
      const names = data.filter(r=>/^\d+(\.\d+)?$/.test(String(r.value).trim())).map(r=>norm(r.key||r.name))
      const missing=[]
      if (!names.some(n=>['铁蛋白','fer','sf','ferritin'].includes(n))) missing.push('铁蛋白')
      if (!names.some(n=>['转铁蛋白饱和度','tsat'].includes(n))) missing.push('TSAT')
      if (missing.length) notes.push('当前列表未找到有效数值：'+missing.join('、')+'。请核对原单。')
    }
    if (notes.length && pack) {
      const reference=index.find(item=>item[2].includes('血红蛋白') && item[2].includes('g/l'))
      if(reference) notes.push('个人资料 · '+reference[0]+'（原文未审核，不能作为治疗目标）\n'+reference[1])
    }
    return {notes,groups:[...new Set(data.map(group).filter(i=>i>=0))]}
  }

  let pack, index=[]
  function read(raw) {
    const p = JSON.parse(raw)
    if (p.version!==1 || !Array.isArray(p.paragraphs) || !p.paragraphs.every(t=>typeof t==='string')
      || !Array.isArray(p.tables) || !p.tables.every(t=>Array.isArray(t)&&t.every(v=>typeof v==='string'))
      || typeof p.source!=='string' || !p.paragraphs.length || !p.docx) throw Error('格式错误')
    const bytes = Uint8Array.from(atob(p.docx), c=>c.charCodeAt(0))
    if (TraceCDS.bytesToHex(TraceCDS.sha256(bytes))!==p.sha256) throw Error('原件校验失败')
    return p
  }
  function load(p) {
    pack=p
    index=p?p.paragraphs.map((t,i)=>['段落 '+(i+1),t]):[]
    if(p) p.tables.forEach((table,i)=>table.forEach((row,j)=>index.push(['表 '+(i+1)+' · 行 '+(j+1),row])))
    for (const item of index) item.push(norm(item[1]))
    panels.forEach(panel=>panel.refresh())
  }
  let error=''
  function embedded() {
    return window.privateKnowledgeBase64
      ? read(new TextDecoder().decode(Uint8Array.from(atob(window.privateKnowledgeBase64), c=>c.charCodeAt(0))))
      : null
  }
  try { const raw=localStorage.getItem(key); load(raw?read(raw):embedded()) }
  catch { error='本地资料读取失败，请重新导入。' }

  function node(parent,tag,text) {
    const el=document.createElement(tag)
    el.textContent=text
    parent.appendChild(el)
    return el
  }
  function mount(id) {
    const box=document.getElementById(id)
    if(!box)return
    box.className='kb-card'
    const head=node(box,'div','')
    head.className='kb-head'
    node(head,'strong','血透知识库 · 临床复核提示')
    node(head,'span','Traceable CDS').className='kb-badge'
    const alert=node(box,'div','')
    alert.setAttribute('role','status')
    alert.className='kb-alert'
    const links=node(box,'div','')
    links.className='kb-chips'
    const pdfLinks=node(box,'div','')
    pdfLinks.className='kb-chips'
    const details=node(box,'details','')
    node(details,'summary','查阅原文、导入知识包与 RAGFlow 检索')
    const status=node(details,'div','')
    status.className='kb-meta'
    const input=node(details,'input','')
    input.type='file'; input.accept='application/json'
    input.style.cssText='display:block;max-width:100%;margin:8px 0'
    const clear=node(details,'button','清除导入，恢复内置资料')
    clear.className='kb-btn-sub'
    clear.onclick=()=>{ if(confirm('移除这台设备上的资料包？')) {
      localStorage.removeItem(key); error=''; load(embedded())
    }}
    input.onchange=async()=>{
      const file=input.files[0]
      input.value=''
      if(!file)return
      try {
        if(file.size>3000000)throw Error('资料包超过 3 MB')
        const raw=await file.text(), p=read(raw)
        if(pack&&!confirm('用新资料包替换现有资料？'))return
        localStorage.setItem(key,raw)
        error='';load(p)
      } catch(e) {status.textContent='导入失败，原资料保留。'+e.message}
    }
    const ctrlRow=node(details,'div','')
    ctrlRow.className='kb-row'
    const select=node(ctrlRow,'select','')
    topics.forEach((list,i)=>select.add(new Option(list.slice(0,2).join(' / '),i)))
    const remote=node(ctrlRow,'button','RAGFlow 检索')
    remote.className='kb-btn-pill'
    remote.onclick=()=>window.RagSearch.open(select.selectedIndex)
    remote.hidden=!window.RagSearch
    const q=node(details,'input','')
    q.type='search'
    q.placeholder='搜索原文关键词，清空后按所选主题匹配'
    const hits=node(details,'div','')
    hits.className='kb-hits'
    let limit=6
    function refresh() {
      status.textContent=error||(pack?pack.source+' · '+pack.paragraphs.length+' 段 / '+pack.tables.length+' 表 · 未审核，仅供查阅':'尚未导入私有 JSON 资料包，本地规则与 PDF 摘录可独立运行。')
      clear.hidden=!pack
      hits.replaceChildren()
      if(!pack)return
      const words=q.value.trim()?[norm(q.value)]:topics[select.selectedIndex].map(norm).filter(w=>w.length>1)
      const found=index.filter(item=>words.some(w=>item[2].includes(w)))
      node(hits,'small','匹配 '+found.length+' 条 · 仅展示文字，排版与插图请核对 Word 原件')
      for(const [loc,text] of found.slice(0,limit)){
        const item=node(hits,'div','')
        item.className='kb-hit'
        node(item,'div',loc).className='kb-hit-loc'
        node(item,'div',text).className='kb-hit-txt'
      }
      if(found.length>limit){
        const more=node(hits,'button','继续查看')
        more.className='kb-btn-sub'
        more.onclick=()=>{limit+=12;refresh()}
      }
    }
    q.oninput=select.onchange=()=>{limit=6;refresh()}
    let lastRows=[]
    panels.set(id,{refresh(){this.update(lastRows)},update(rows){
      lastRows=rows
      window.PdfLibrary?.link(pdfLinks,rows)
      const {notes,groups}=evaluate(rows)
      alert.classList.toggle('is-alert',!!notes.length)
      alert.textContent=notes.join('\n')||'未触发 Hb 复核规则，不代表其他指标正常。'
      links.replaceChildren()
      if(pack)for(const i of groups){
        const btn=node(links,'button',topics[i][0]+'相关原文')
        btn.className='kb-chip'
        btn.onclick=()=>{details.open=true;select.selectedIndex=i;q.value='';limit=6;refresh()}
      }
      if(groups.length && !q.value) select.selectedIndex=groups.includes(0)?0:groups[0]
      if(notes.length && pack)details.open=true
      refresh()
    }})
    refresh()
  }
  return {mount,evaluate,hbValue,read,update(id,rows){panels.get(id)?.update(rows)}}
})()
