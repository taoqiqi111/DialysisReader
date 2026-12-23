from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil, tempfile, subprocess, sys
import fitz
# Run from repository root. Fixtures have no patient records.

with sync_playwright() as tool, tempfile.TemporaryDirectory() as td:
 subprocess.run([sys.executable,'knowledge/pdf_build.py',td],check=True)
 doc=fitz.open()
 for i in range(3):
  p=doc.new_page()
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
  page.set_default_timeout(4000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e: print(e.text[:160]) if e.type=='error' else None)
  page.goto((folder/(html+'.html')).as_uri())
  print(app,errors,flush=True)
  def click(css):page.locator(css).first.click()
  def btn(text):page.get_by_role('button',name=text,exact=True).first.click()
  click('#pdfLibrary')
  page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'test.pdf')
  try:
   page.locator('.page canvas').first.wait_for()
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
   page.wait_for_timeout(200);page.reload();click('#pdfLibrary');btn('知识摘录')
   assert page.locator('#list .card').count()==3
   btn('定位原文');page.locator('.mark').first.wait_for()
   click('#back');page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'plain.pdf')
   page.wait_for_timeout(1200);click('#toc');print('plain',page.locator('#sheet').last.inner_text()[:160])
   assert '1. Dialysis Guide' in page.locator('#sheet').last.inner_text()
   btn('关闭')
   click('#back')
   page.locator('#pick[accept="application/pdf"]').set_input_files(Path(td)/'scan.pdf')
   page.wait_for_function("() => [...document.body.children].find(a=>a.shadowRoot).shadowRoot.querySelector('#message').textContent.includes('未发现')",timeout=7000)
   assert not page.locator('.layer span').count()
   click('#toc');btn('＋ 手动设置章节起点')
   page.locator('#screen #sheet input').first.fill('扫描件节选')
   btn('保存标题')
   assert '扫描件节选' in page.locator('#sheet').last.inner_text()
   btn('关闭');click('#more');btn('左右翻页')
   click('#more');btn('全屏');click('#resume');click('#night')
   assert not errors,errors
  except:
   print('ERROR',errors,page.locator('#screen').last.inner_text()[:350]);raise
  page.close()
 b.close()
