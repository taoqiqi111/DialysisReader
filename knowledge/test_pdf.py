from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil, tempfile, subprocess, sys
import fitz
# Run from repository root. Fixtures have no patient records.

with sync_playwright() as tool, tempfile.TemporaryDirectory() as td:
 subprocess.run([sys.executable,'knowledge/pdf_build.py',td],check=True)
 doc=fitz.open()
 for i in range(3):
  p=doc.new_page(width=842 if i==1 else 595,height=595 if i==1 else 842)
  for x in [12,p.rect.width/2+6]:
   p.insert_text((x,245),'Column text with right edge marker')
  if not i:
   p.insert_text((40,196),'Abstract  Evidence and recommendations for mobile reading.',fontsize=12)
   for j in range(8):
    for x,label in [(44,'Left'),(318,'Right')]:
     p.insert_text((x,288+j*17),label+' column. This is a sample of text for testing.',fontsize=10)
   p.draw_rect(fitz.Rect(44,430,552,510),fill=(.45,.76,.83))
   p.insert_text((210,470),'Full width figure',fontsize=12)
   for j in range(6):
    for x,label in [(44,'After left'),(318,'After right')]:
     p.insert_text((x,535+j*17),label+' second text block in reading order',fontsize=10)
  else:
   p.draw_rect(fitz.Rect(5,5,p.rect.width-5,p.rect.height-5),color=(1,0,0))
  p.insert_text((40,80),str(i+1)+'. Dialysis Guide',fontsize=24)
  p.insert_text((40,125),'Hemoglobin Hb report 123',fontsize=14)
  p.insert_text((40,166),'血红蛋白与铁代谢',fontname='china-s',fontsize=14)
 doc.save(Path(td)/'plain.pdf')
 doc.set_toc([[1,'第一章',1],[2,'第一节',2],[1,'第二章',3]])
 doc.save(Path(td)/'test.pdf')
 flat=fitz.open()
 flat.new_page().insert_image(fitz.Rect(0,0,595,842),stream=doc[0].get_pixmap().tobytes())
 flat.save(Path(td)/'scan.pdf')
 b=tool.chromium.launch(executable_path=os.getenv('CHROME'))
 for app,html in [('android','reader'),('dialysis-app/app','index')]:
  folder=Path(td)/html
  shutil.copytree(app+'/src/main/assets',folder)
  shutil.copytree('knowledge/assets',folder,dirs_exist_ok=True)
  shutil.copy(Path(td)/'pdf-engine.js',folder)
  (folder/"knowledge-pack.js").write_text("window.privateKnowledgeBase64=''")
  (folder/'rules.js').write_text(Path('lab.mjs').read_text().replace('export ',''))
  page=b.new_page(viewport=dict(width=390,height=844))
  page.set_default_timeout(20000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e: print(e.text[:160]) if e.type=='error' else None)
  page.goto((folder/(html+'.html')).as_uri())
  print(app,errors,flush=True)
  def click(css):page.locator(css).first.click()
  def btn(text):page.get_by_role('button',name=text,exact=True).first.click()
  click('#tabLibrary' if html=='reader' else '#pdfLibrary')
  page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'test.pdf')
  try:
   smart=page.locator('.smart[data-n="0"]')
   smart.locator('.region').first.wait_for()
   kinds=smart.locator('.region').evaluate_all('nodes=>nodes.map(a=>a.className.split(" ")[1])')
   print(kinds)
   assert '血红蛋白与铁代谢' in smart.text_content()
   assert 'heading' in kinds and 'abstract' in kinds
   assert [k for k in kinds if k in ['left','right','image']]==['left','right','image','left','right']
   assert 'Left column' in smart.locator('.left').first.text_content()
   assert 'Right column' in smart.locator('.right').first.text_content()
   assert smart.evaluate('a=>a.scrollWidth<=a.clientWidth')
   click('#night')
   assert smart.locator('.left canvas').first.evaluate("c=>getComputedStyle(c).filter.includes('invert')")
   click('#night')
   click('#rfPlus');click('#rfMinus')
   smart.locator('.right').first.evaluate('''div=>{
    const sel=div.getRootNode().getSelection(),range=document.createRange()
    const spans=div.querySelectorAll('.layer span')
    range.setStart(spans[0].firstChild,0);range.setEnd(spans[4].firstChild,1)
    sel.removeAllRanges();sel.addRange(range);div.getRootNode().querySelector('#clip').click()
   }''')
   btn('保存到知识库')
   page.locator('.mark').first.wait_for()
   assert page.locator('.mark').first.evaluate('m=>parseFloat(m.style.left)>50')
   click('#fit')
   smart.locator('.right').first.wait_for()
   click('#fit')
   page.locator('.page canvas').first.wait_for()
   frame=page.locator('#screen #viewport')
   def widths():
    return frame.evaluate("""v=>[v.clientWidth,v.scrollWidth,v.scrollLeft,v.getBoundingClientRect().width,...Array.from(v.children,a=>a.getBoundingClientRect().width)]""")
   page.locator('#screen').evaluate("s=>s.style.right='70px'")
   page.wait_for_timeout(400)
   def check_fit(expected):
    w=widths()
    assert w==[expected,expected,0,expected]+[expected]*(len(w)-4),w
    assert frame.locator('canvas').first.bounding_box()['width']==expected
   check_fit(320)
   page.locator('#screen').evaluate("s=>s.style.right=''")
   page.wait_for_timeout(400)
   frame.evaluate("""v=>{
    for(const [type,d] of [['touchstart',100],['touchmove',135],['touchcancel',0]]){
      const e=new Event(type,{cancelable:true})
      e.touches=d?[{clientX:0,clientY:100},{clientX:d,clientY:100}]:[]
      v.dispatchEvent(e)
    }
   }""")
   page.wait_for_timeout(300)
   check_fit(390)
   click('#more');btn('放大')
   assert widths()[1]>390
   click('#fit');check_fit(390)
   click('#more');btn('放大')
   page.set_viewport_size(dict(width=353,height=768))
   page.wait_for_timeout(400)
   check_fit(353)
   page.set_viewport_size(dict(width=390,height=844))
   page.wait_for_timeout(400)
   check_fit(390)
   print('PASS resize, canceled pinch, zoom and fit')
   click('#toc')
   print(page.locator('#sheet').last.inner_text()[:240])
   btn('整章入库')
   page.locator('#screen #sheet input').nth(2).fill('Hb')
   btn('保存到知识库')
   page.locator('.mark').first.wait_for()
   click('#clip');btn('框选区域')
   page.mouse.move(30,145);page.mouse.down();page.mouse.move(254,273,steps=4);page.mouse.up()
   btn('保存到知识库')
   page.wait_for_timeout(300)
   page.evaluate("""()=>{let r=document.querySelector('[id=pdfLibrary]').ownerDocument.body;let s=Array.from(r.children).find(x=>x.shadowRoot).shadowRoot;let text=s.querySelectorAll('.layer span');let range=document.createRange();range.setStart(text[0].firstChild,0);range.setEnd(text[8].firstChild,1);let sel=s.getSelection();sel.removeAllRanges();sel.addRange(range);s.querySelector('#clip').click()}""")
   print('text',page.locator('#sheet').last.inner_text()[:100])
   btn('保存到知识库')
   page.locator('#screen #sheet').wait_for(state='hidden');page.reload();click('#tabLibrary' if html=='reader' else '#pdfLibrary');btn('知识摘录')
   page.locator('#screen #list .card').nth(2).wait_for()
   assert page.locator('#screen #list .card').count()==4
   btn('定位原文');page.locator('.mark').first.wait_for()
   click('#back');page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'plain.pdf')
   page.locator('#screen #message').filter(has_text='已按标题分段').wait_for();click('#toc');print('plain',page.locator('#sheet').last.inner_text()[:160])
   assert '1. Dialysis Guide' in page.locator('#sheet').last.inner_text()
   btn('关闭')
   click('#back')
   page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'scan.pdf')
   page.wait_for_function("() => [...document.body.children].find(a=>a.shadowRoot).shadowRoot.querySelector('#message').textContent.includes('未发现')",timeout=20000)
   assert not page.locator('.layer span').count()
   assert page.locator('.smart canvas').count()
   click('#toc');btn('＋ 手动设置章节起点')
   page.locator('#screen #sheet input').first.fill('扫描件节选')
   btn('保存标题')
   page.locator('#screen #sheet summary').filter(has_text='扫描件节选').wait_for()
   btn('关闭');click('#more');btn('左右翻页')
   click('#more');btn('全屏');click('#resume');click('#night')
   assert not errors,errors
  except:
   print('ERROR',errors,page.locator('#screen').last.inner_text()[:350]);raise
  page.close()
 b.close()
