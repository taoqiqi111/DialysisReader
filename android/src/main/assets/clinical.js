// Offline educational notes. Reference examples never populate a laboratory's result.
const LabNotes=(()=>{
const refs={
 "book": [
  "万学红、卢雪峰《诊断学》第10版（人卫，书目简介）",
  "https://medu.pmph.com/readdetail/todetail.action?id=32419"
 ],
 "henry": [
  "Henry’s Clinical Diagnosis and Management by Laboratory Methods, 24th ed.（出版社目录）",
  "https://shop.elsevier.com/books/henrys-clinical-diagnosis-and-management-by-laboratory-methods/mcpherson/978-0-323-67320-4"
 ],
 "lab": [
  "How to Understand Your Lab Results: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/how-to-understand-your-lab-results/"
 ],
 "stand": [
  "WS/T 405—2012 成人血细胞分析参考区间，表 1",
  "https://www.nhc.gov.cn/ewebeditor/uploadfile/2013/01/20130109171100186.pdf#page=3"
 ],
 "li1": [
  "WS/T 404.1—2012 肝酶，表 1",
  "https://www.nhc.gov.cn/wjw/s9492/201301/9b2e494990ce4825a48b4b476f6f928b/files/1739781504016_48990.pdf#page=3"
 ],
 "li2": [
  "WS/T 404.2—2012 总蛋白与白蛋白，表 1",
  "https://www.nhc.gov.cn/wjw/s9492/201301/99b1eace1d6943699f6a2d5def0d6dc8/files/1739781505289_41802.pdf#page=3"
 ],
 "salt": [
  "WS/T 404.3—2012 钾钠氯，表 1",
  "https://www.nhc.gov.cn/ewebeditor/uploadfile/2013/01/20130109170954741.pdf#page=3"
 ],
 "li5": [
  "WS/T 404.5—2015 尿素与肌酐，表 1",
  "https://www.nhc.gov.cn/ewebeditor/uploadfile/2015/05/20150504152412571.pdf#page=3"
 ],
 "li6": [
  "WS/T 404.6—2015 钙磷镁铁，表 1",
  "https://www.nhc.gov.cn/wjw/s9492/201504/fc914ad5981a49a88213940422ad24e1/files/1739781583780_16290.pdf#page=3"
 ],
 "li7": [
  "WS/T 404.7—2015 LDH 与 CK，表 1",
  "https://www.nhc.gov.cn/wjw/s9492/201504/b2c5ce5c437d4cf789554a6a6079d162/files/1739781556078_13223.pdf#page=3"
 ],
 "liv8": [
  "WS/T 404.8—2015 血清淀粉酶，表 1",
  "https://www.nhc.gov.cn/fzs/c100047/201505/c3f096ab7b35454ca034c6819a483736/files/1733123480367_33031.pdf#page=3"
 ],
 "ch": [
  "WS/T 404.9—2026 血清蛋白项目，表 1",
  "https://www.nhc.gov.cn/fzs/c100048/202606/1d8e67475848413cb4447e1b49037888/files/WST%20404.9%E2%80%942026.pdf#page=2"
 ],
 "kd": [
  "KDIGO 2026 贫血指南 · 血液透析流程图",
  "https://kdigo.org/wp-content/uploads/2026/03/KDIGO-2026-Anemia-Guideline-Central-Illustration-1-Hemodialysis.pdf#page=1"
 ],
 "d": [
  "KDIGO CKD-MBD 2017 · 4.2.3",
  "https://kdigo.org/wp-content/uploads/2026/04/KDIGO-2017-CKD-MBD-Guideline.pdf#page=18"
 ],
 "blood": [
  "Evaluation of Anemia - Hematology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/hematology-and-oncology/approach-to-the-patient-with-anemia/evaluation-of-anemia"
 ],
 "diff": [
  "Blood differential test: MedlinePlus Medical Encyclopedia",
  "https://medlineplus.gov/ency/article/003657.htm"
 ],
 "plt": [
  "Platelet count: MedlinePlus Medical Encyclopedia",
  "https://www.medlineplus.gov/ency/article/003647.htm"
 ],
 "mpv": [
  "MPV Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/mpv-blood-test/"
 ],
 "rdw": [
  "RDW (Red Cell Distribution Width): MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/rdw-red-cell-distribution-width/"
 ],
 "renal": [
  "BUN and Creatinine - Clinical Methods - NCBI Bookshelf",
  "https://ncbi.nlm.nih.gov/books/NBK305/?report=reader"
 ],
 "protein": [
  "Total Protein and Albumin/Globulin (A/G) Ratio : MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/total-protein-and-albumin-globulin-a-g-ratio/"
 ],
 "urcr": [
  "CRTFR - Overview: Creatinine, Random, Urine (Non-Orderable)",
  "https://www.mayocliniclabs.com/test-catalog/overview/618560"
 ],
 "b2": [
  "B2MU - Overview: Beta-2 Microglobulin, Random, Urine",
  "https://www.mayocliniclabs.com/test-catalog/overview/602026"
 ],
 "nag": [
  "The clinical value of urinary N-acetyl-beta-D-glucosaminidase levels in childhood age group.",
  "https://pubmed.ncbi.nlm.nih.gov/11873947/"
 ],
 "comp": [
  "Complement Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/complement-blood-test/"
 ],
 "lipids": [
  "Dyslipidemia - Endocrinology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/lipid-disorders/dyslipidemia"
 ],
 "lft": [
  "Laboratory Tests of the Liver and Gallbladder - Hepatology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/hepatic-and-biliary-disorders/testing-for-hepatic-and-biliary-disorders/laboratory-tests-of-the-liver-and-gallbladder?media=full%27"
 ],
 "ca": [
  "Calcium Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/calcium-blood-test/"
 ],
 "pot": [
  "Potassium Blood Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/potassium-blood-test/"
 ],
 "na": [
  "Sodium Blood Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/sodium-blood-test/"
 ],
 "cl": [
  "Chloride Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/chloride-blood-test/"
 ],
 "co": [
  "Carbon Dioxide (CO2) in Blood: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/carbon-dioxide-co2-in-blood/"
 ],
 "gl": [
  "Blood Glucose Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/blood-glucose-test/"
 ],
 "ua": [
  "Uric Acid Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/uric-acid-test/"
 ],
 "egfr": [
  "Estimated GFR (eGFR) Test: Kidney Function Levels, Stages, and What to Do Next | National Kidney Foundation",
  "https://www.kidney.org/kidney-topics/estimated-glomerular-filtration-rate-egfr?page=1"
 ],
 "am": [
  "Amylase Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/amylase-test/"
 ],
 "lip": [
  "Lipase Tests: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/lipase-tests/"
 ],
 "ck": [
  "Creatine Kinase Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/creatine-kinase-test/"
 ],
 "ld": [
  "Lactate Dehydrogenase (LDH) Isoenzymes Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/lactate-dehydrogenase-ldh-isoenzymes-test/"
 ],
 "cr": [
  "C-Reactive Protein (CRP) Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/"
 ],
 "bile": [
  "BAPS - Overview: Bile Acid Profile, Serum",
  "https://www.mayocliniclabs.com/test-catalog/overview/62538"
 ],
 "pre": [
  "Prealbumin Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/prealbumin-blood-test/"
 ],
 "che": [
  "Cholinesterase - blood: MedlinePlus Medical Encyclopedia",
  "https://www.medlineplus.gov/ency/article/003358.htm"
 ],
 "saa": [
  "Immune functions of serum amyloid A.",
  "https://pubmed.ncbi.nlm.nih.gov/23237509/"
 ],
 "mAST": [
  "Clinical and diagnostic significance of aspartate aminotransferase isoenzymes in sera of patients with liver diseases.",
  "https://pubmed.ncbi.nlm.nih.gov/6716055/"
 ],
 "hbdh": [
  "Comparative study on determination of alpha-hydroxybutyrate dehydrogenase, lactate dehydrogenase isoenzyme LDH-1 by adsorption on DEAE Sephadex A-50 & electrophoresis.",
  "https://pubmed.ncbi.nlm.nih.gov/1428054/"
 ],
 "ada": [
  "[Enzymatic activity of serum adenosine deaminase in different liver disorders].",
  "https://pubmed.ncbi.nlm.nih.gov/2491553/"
 ],
 "sod2": [
  "生化组特色检测项目介绍 医院资源 -首都医科大学附属北京地坛医院",
  "https://www.bjdth.com.cn/Html/News/Articles/1000070.html"
 ],
 "plate": [
  "The use of platelet indices, plateletcrit, mean platelet volume and platelet distribution width in emergency non-traumatic abdominal surgery: a systematic review",
  "https://pmc.ncbi.nlm.nih.gov/articles/PMC4910273/"
 ],
 "plcr": [
  "Sex-divided reference intervals for mean platelet volume, platelet large cell ratio and plateletcrit using the Sysmex XN-10 automated haematology analyzer in a UK population",
  "https://pmc.ncbi.nlm.nih.gov/articles/PMC6517618/"
 ],
 "lpa": [
  "Lipoprotein (a) Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/lipoprotein-a-blood-test/"
 ],
 "rbc": [
  "RBC count: MedlinePlus Medical Encyclopedia",
  "https://medlineplus.gov/ency/article/003644.htm"
 ],
 "phos": [
  "Phosphate in Blood Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/phosphate-in-blood-test/"
 ],
 "pth": [
  "Parathyroid Hormone (PTH) Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/parathyroid-hormone-pth-test/"
 ],
 "fer": [
  "Ferritin Blood Test: MedlinePlus Medical Test",
  "https://www.medlineplus.gov/lab-tests/ferritin-blood-test/"
 ],
 "mg": [
  "Magnesium Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/magnesium-blood-test/"
 ],
 "nr": [
  "RBC indices: MedlinePlus Medical Encyclopedia",
  "https://www.medlineplus.gov/ency/article/003648.htm"
 ],
 "album": [
  "Albumin Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/albumin-blood-test/"
 ],
 "wbc": [
  "WBC count: MedlinePlus Medical Encyclopedia",
  "https://www.medlineplus.gov/ency/article/003643.htm"
 ],
 "hypo": [
  "Hypokalemia - Nephrology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hypokalemia"
 ],
 "mono": [
  "Monocytopenia - Hematology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/hematology/leukopenias/monocytopenia?client=%27"
 ],
 "iron": [
  "Anemia in Chronic Kidney Disease (CKD): Symptoms & Treatment | National Kidney Foundation",
  "https://www.kidney.org/kidney-topics/anemia-ckd?page=0"
 ],
 "iron2": [
  "Iron Tests: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/iron-tests/"
 ],
 "urate": [
  "Uric acid urine test: MedlinePlus Medical Encyclopedia",
  "https://medlineplus.gov/ency/article/003616.htm"
 ],
 "serum": [
  "Mayo Clinic Laboratories · β₂-微球蛋白（血清）",
  "https://www.mayocliniclabs.com/api/sitecore/TestCatalog/DownloadTestCatalog?testId=800084#page=2"
 ],
 "high": [
  "Secondary Erythrocytosis - Hematology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/hematology-and-oncology/myeloproliferative-disorders/secondary-erythrocytosis"
 ],
 "apo": [
  "HDL test: MedlinePlus Medical Encyclopedia",
  "https://www.medlineplus.gov/ency/article/007810.htm"
 ],
 "mch": [
  "MCH in a Blood Test (Mean Corpuscular Hemoglobin)",
  "https://my.clevelandclinic.org/health/diagnostics/mch-blood-test"
 ],
 "bili": [
  "Bilirubin Blood Test: MedlinePlus Medical Test",
  "https://medlineplus.gov/lab-tests/bilirubin-blood-test/"
 ],
 "urine": [
  "uACR Urine Test for Albuminuria: How to Get Tested and Understand Your Results | National Kidney Foundation",
  "https://www.kidney.org/kidney-topics/urine-albumin-creatinine-ratio-uacr"
 ],
 "miner": [
  "Hyperkalemia - Nephrology - MSD Manual Professional Edition",
  "https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hyperkalemia?autoredirectid=37381"
 ]
}
const groups=['血常规','生化与免疫','尿液','透析相关补充']
const entries=[]
const norm=s=>String(s||'').normalize('NFKC').toUpperCase().replace(/[\s*★()·•、:：_]/g,'').replace(/[‐‑–—]/g,'-').replaceAll('Β','B').replaceAll('Α','A').replaceAll('Γ','G')
const no='单独偏低缺乏特异性，先核对方法、样本及历次结果。'
const non='没有可通用的单项病因解释，需结合检测方法与相关指标。'
let group=0
function add(names,high,low,sources,reference='',note=''){
 const [name,code,...other]=names.split('|')
 const ids=sources.split(' ')
 const aliases=[name,code,...other]
 if(group===0&&reference)ids.push('stand')
 entries.push({group,name,code,keys:[...aliases,...aliases.slice(1).flatMap(x=>[x+name,name+x])].map(norm),high,low:low||no,ids,reference,note})
}
const anemia='贫血可与缺铁、失血、慢性炎症或肾病相关；需结合红细胞指数、铁状态等。'
const conc='脱水导致血液浓缩、慢性缺氧或促红细胞生成刺激剂影响。'
add('红细胞|RBC|红细胞计数',conc,anemia,'rbc high blood','男 4.3–5.8，女 3.8–5.1 ×10¹²/L')
add('血红蛋白|HGB|Hb|血色素',conc,anemia,'blood high kd iron','男 130–175，女 115–150 g/L','透析贫血评估还需结合铁蛋白、TSAT 与治疗情况。健康成人区间不能用作治疗目标。')
add('红细胞压积|HCT|红细胞比容',conc,'贫血或血液稀释。','rbc high blood','男 0.40–0.50，女 0.35–0.45 L/L；百分数分别为 40–50%、35–45%')
add('平均红细胞体积|MCV|红细胞平均体积|平均红细胞容积','维生素 B12 或叶酸缺乏、饮酒或肝病。','缺铁或地中海贫血。','blood nr','82–100 fL')
add('平均红细胞血红蛋白量|MCH|平均血红蛋白量','红细胞体积增大时可随之增加。','缺铁等导致单个红细胞携带的血红蛋白较少。','mch nr blood','27–34 pg')
add('平均红细胞血红蛋白浓度|MCHC|平均血红蛋白浓度','可见于球形红细胞增多；应先排除检测干扰。','缺铁等低色素性改变。','blood nr','316–354 g/L')
for(const suffix of ['CV','SD'])add('红细胞分布宽度'+suffix+'|RDW-'+suffix+'|RDW'+suffix+'|红细胞体积分布宽度'+suffix,'红细胞大小差异增大，可见于缺铁或混合性贫血。','红细胞大小较一致，孤立偏低通常不用于诊断。','rdw blood','','CV 与 SD 的单位不同，不能混用。')
add('白细胞|WBC|白细胞计数','感染、炎症、应激或糖皮质激素影响。','部分病毒感染、药物或骨髓抑制。','wbc diff','3.5–9.5 ×10⁹/L')
const differential=[
 ['中性粒细胞','NEUT','NEU','40–75','1.8–6.3','细菌感染、急性应激或糖皮质激素影响。','病毒感染、药物或骨髓抑制。'],
 ['淋巴细胞','LYMPH','LYM','20–50','1.1–3.2','部分病毒感染或淋巴细胞增殖性疾病。','糖皮质激素、免疫抑制或重症感染。'],
 ['单核细胞','MONO','MON','3–10','0.1–0.6','慢性感染、炎症或感染恢复期。','骨髓抑制、药物或某些感染。'],
 ['嗜酸性粒细胞','EOS','EO','0.4–8.0','0.02–0.52','过敏、药物反应或部分寄生虫感染。','急性应激或糖皮质激素影响。'],
 ['嗜碱性粒细胞','BASO','BAS','0–1','0–0.06','过敏或某些骨髓增殖性疾病。','低值常缺乏特异性；区间下限可为零。']
]
for(const pct of [true,false])for(const [n,c,k,p,a,h,l] of differential){
 const t=n.replace('性粒','')
 const names=pct?[n+'百分比',c+'%',k+'%',n+'%',n+'百分数',t+'百分比',t+'百分数',n+'比率']:[n+'绝对值',c+'#',k+'#',n,n+'计数',t,t+'绝对值']
 add(names.join('|'),h,l,'diff wbc mono',pct?p+'%':a+' ×10⁹/L',pct?'这是相对占比。其他细胞变化也会使比例改变，请同时查看绝对计数。':'按绝对计数解读，不能套用百分比区间。')
}
add('血小板|PLT|血小板计数','感染、炎症、缺铁或骨髓增殖性疾病。','生成减少、免疫破坏或消耗增加。标本中血小板聚集可致假低。','plt stand','125–350 ×10⁹/L')
add('平均血小板体积|MPV','血小板消耗后代偿性生成较多大血小板时可升高。','骨髓生成减少时可偏低，需结合血小板计数。','mpv plate')
add('血小板压积|PCT-PLT|血小板比容|PCT血小板压积','血小板数量或平均体积增加。','血小板数量或平均体积减少。','plate','','PCT 也可指降钙素原。单独出现的缩写不自动匹配。')
add('血小板分布宽度|PDW|血小板体积分布宽度','血小板体积差异较大，可受生成与消耗变化影响。','体积差异较小，孤立低值不提示特定病因。','plate plcr')
add('大型血小板比率|P-LCR|PLCR|大血小板比率|大血小板比例','大血小板占比增加，可与血小板更新加快有关。','大血小板占比减少，结合 MPV、计数与仪器方法看。','plcr mpv')
group=1
add('总胆汁酸|TBA','餐后采血、胆汁淤积或肝脏清除能力下降。',null,'bile lft')
add('总胆红素|TBIL|TB','溶血、肝细胞受损或胆汁排出受阻。',null,'bili lft')
add('直接胆红素|DBIL|结合胆红素','胆汁淤积、胆道梗阻或肝细胞排泄障碍。',null,'lft bili')
add('间接胆红素|IBIL|非结合胆红素','溶血或胆红素结合能力下降，如 Gilbert 综合征。',null,'lft bili')
add('丙氨酸氨基转移酶|ALT|谷丙转氨酶|GPT','脂肪性肝病、病毒性肝炎或药物相关肝损伤。',null,'lft li1','不含 P5P 男 9–50、女 7–40；含 P5P 男 9–60、女 7–45 U/L')
add('天门冬氨酸氨基转移酶|AST|谷草转氨酶|GOT','肝细胞受损、肌肉损伤或标本溶血。',null,'lft li1','不含 P5P 男 15–40、女 13–35；含 P5P 男 15–45、女 13–40 U/L')
add('转氨酶比值|AST/ALT|AST:AL|谷草/谷丙','AST 相对增高或 ALT 偏低；先看两项原值。','ALT 相对增高或 AST 偏低。不能单凭比值确定病因。','lft','','此项按 AST 除以 ALT 解读，先核对分子和分母。')
add('线粒体型谷草转氨酶|mAST|线粒体天门冬氨酸氨基转移酶','肝细胞损伤时可增高；需要核对同工酶检测方法。',null,'mAST')
add('γ-谷氨酰转移酶|GGT|γ-GT|γ-谷氨酰转肽酶|谷氨酰转移酶','胆汁淤积、饮酒或药物诱导。',null,'lft li1','男 10–60，女 7–45 U/L')
add('碱性磷酸酶|ALP','胆汁淤积或骨转换增加，可结合 GGT 和骨矿物质相关指标。','营养因素或罕见低磷酸酶症等。','lft lowalp li1','男 45–125；女 20–49 岁 35–100、50–79 岁 50–135 U/L')
Object.assign(refs,{"adequacy":["# What happens if my access is not working well?","https://www.kidney.org/sites/default/files/hemodialysis_access.pdf#page=15"],"adequacy2":["6.1. Appendix A Simplified mathematics of urea clearance - UK Kidney Association","https://guidelines.ukkidney.org/haemodialysis/appendices/appendix-a/"],"dialb2":["[Efficiency of high-flow dialyzers in removal of beta-2-microglobulin].","https://pubmed.ncbi.nlm.nih.gov/11769451/"],"cheh":["Influence of lipid imbalance on butyrylcholinesterase activity and biotransformation efficiency.","https://pubmed.ncbi.nlm.nih.gov/22570941/"],"tsat2":["TRSF - Overview: Transferrin, Serum","https://www.mayocliniclabs.com/test-catalog/overview/34623"],"sod3":["Comparison between different assays for superoxide dismutase-like activity.","https://pubmed.ncbi.nlm.nih.gov/1649102/"]})
add('胆碱酯酶|CHE|血清胆碱酯酶','部分研究观察到与肥胖或血脂异常相关，不能据此确定病因。','肝合成能力下降、营养不良、遗传因素或胆碱酯酶抑制剂影响。','che cheh','','此处指血清胆碱酯酶，不套用于红细胞乙酰胆碱酯酶。')
add('总蛋白|TP|血清总蛋白','血液浓缩或免疫球蛋白增多。','肝合成减少、营养不足或肾脏丢失蛋白。','protein li2','65–85 g/L')
add('白蛋白|ALB|血清白蛋白','常与脱水、血液浓缩有关。','炎症、肝合成减少、蛋白丢失或血液稀释。','album protein li2','40–55 g/L','透析患者需结合容量状态及炎症，不宜单独用于判断营养。')
add('球蛋白|GLO|GLB','慢性炎症、感染或免疫球蛋白增多。','免疫球蛋白减少或蛋白丢失。','protein li2','20–40 g/L')
add('白球比例|A/G|白球比|白蛋白/球蛋白比值','球蛋白相对减少或白蛋白相对增加。','白蛋白降低或球蛋白升高。','protein li2','1.2–2.4')
add('前白蛋白|PALB|前清蛋白','肾功能减退或部分药物影响。','炎症、肝病或营养摄入不足。','pre ch','男 200–430，女 180–350 mg/L')
add('尿素|UREA|血清尿素|血尿素','肾清除减少、脱水、蛋白分解增加或消化道出血。','蛋白摄入少、严重肝病或透析清除后。','renal li5','20–59 岁男 3.1–8.0、女 2.6–7.5；60–79 岁男 3.6–9.5、女 3.1–8.8 mmol/L','核对透析前后采血时点。尿素与尿素氮不可直接混用。')
add('肌酐|CREA|SCR|血肌酐|血清肌酐','肾清除下降或肌肉损伤等。','肌肉量少、血液稀释或透析清除后。','renal li5','20–59 岁男 57–97、女 41–73；60–79 岁男 57–111、女 41–81 μmol/L','仅适用溯源至 ID-MS 的方法。需区分血、尿标本与透析前后。')
add('估算肾小球滤过率|eGFR|肾小球滤过率','低肌肉量可能使基于肌酐的估算偏高。','肾滤过功能降低或肌酐生成增加影响估算。','egfr renal','','维持透析时不可据此判断透析充分性；核对估算公式及适用条件。')
add('尿酸|UA|血尿酸|血清尿酸','肾排泄减少、嘌呤负荷增加或细胞分解增多。','降尿酸药物影响或尿酸排泄增加。','ua urate','','此处指血液标本，不适用于尿液尿酸。')
add('钾|K|K+|血钾|血清钾','肾排钾减少、部分药物或酸碱变化。标本溶血也可造成假高。','腹泻、部分利尿剂或钾转入细胞。','pot miner hypo salt','3.5–5.3 mmol/L','核对标本溶血与透析时点。若有危急值通知应立即按医院流程处理。')
add('钠|NA|Na+|血钠|血清钠','水分丢失相对较多，或钠负荷增加。','水潴留、胃肠道失钠或利尿剂影响。','na salt','137–147 mmol/L')
add('氯|CL|Cl-|血氯|血清氯','水分不足、腹泻导致碳酸氢盐丢失等。','呕吐、利尿剂影响或代谢性碱中毒。','cl salt','99–110 mmol/L')
add('总钙|CA|钙|血钙|血清总钙','甲状旁腺功能亢进或维生素 D 过量等。','维生素 D 缺乏、慢性肾病或低白蛋白使总钙下降。','ca li6 d','2.11–2.52 mmol/L','不适用于离子钙；结合白蛋白、磷与 PTH 趋势。')
add('总二氧化碳|CO2|TCO2|二氧化碳','可见于代谢性碱中毒或慢性呼吸性酸中毒的代偿。','可见于代谢性酸中毒或呼吸性碱中毒的代偿。','co','','这里指生化总 CO₂，不是血气二氧化碳分压。')
Object.assign(refs,{"lowalp":["ALP - blood test: MedlinePlus Medical Encyclopedia","https://medlineplus.gov/ency/article/003470.htm"],"lowld":["Hypolipidemia - Endocrinology - MSD Manual Professional Edition","https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/lipid-disorders/hypolipidemia"],"hdl":["Isolated Elevated High-Density Lipoprotein Cholesterol (HDL-C) Levels - Endocrinology - MSD Manual Professional Edition","https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/lipid-disorders/isolated-elevated-high-density-lipoprotein-cholesterol-hdl-c-levels?autoredirectid=29040"],"chol":["Cholesterol Levels: MedlinePlus Medical Test","https://medlineplus.gov/lab-tests/cholesterol-levels/"],"hbD2":["An historical approach to the diagnostic biomarkers of acute coronary syndrome","https://pmc.ncbi.nlm.nih.gov/articles/PMC4885896/"],"nag2":["Urinary N-acetyl-beta-glucosaminidase activity in type I diabetes mellitus.","https://pubmed.ncbi.nlm.nih.gov/7762951/"],"bg":["BUN (Blood Urea Nitrogen): MedlinePlus Medical Test","https://www.medlineplus.gov/lab-tests/bun-blood-urea-nitrogen/"]})
const lipidNote='血脂干预目标取决于心血管风险，报告区间不能替代个人目标。'
add('甘油三酯|TG|三酰甘油','非空腹、饮酒、糖代谢异常或慢性肾病。','摄入不足或吸收不良等。','lipids lowld chol','',lipidNote)
add('总胆固醇|CHOL|TC','遗传、甲状腺功能减退或肾病综合征。','降脂治疗、甲状腺功能亢进或营养不足。','lipids lowld','',lipidNote)
add('高密度脂蛋白胆固醇|HDL-C|HDL|高密度脂蛋白','遗传差异、饮酒或某些药物影响。','吸烟、肥胖、胰岛素抵抗或甘油三酯升高。','lipids hdl apo','',lipidNote)
add('低密度脂蛋白胆固醇|LDL-C|LDL|低密度脂蛋白','遗传因素、甲状腺功能减退或肾病综合征。','降脂治疗、营养不良或甲状腺功能亢进。','lipids lowld','',lipidNote)
add('脂蛋白(a)|Lp(a)|脂蛋白a','浓度主要受遗传影响，升高与心血管风险有关。','较低通常不提示疾病。','lpa','','不可将 mg/dL 与 nmol/L 作固定比例换算。')
add('葡萄糖|GLU|血糖|空腹血糖','进食、糖尿病、应激或糖皮质激素作用。','降糖药物、进食不足或部分肝肾疾病。','gl','','需区分空腹与餐后。单次异常不能直接确定诊断。')
add('肌酸激酶|CK|CPK','剧烈运动、肌肉损伤或药物影响。',null,'ck li7','男 50–310，女 40–200 U/L')
add('乳酸脱氢酶|LDH|LD','组织损伤、溶血或标本处理造成的细胞破裂。',null,'ld li7','120–250 U/L')
add('α-羟丁酸脱氢酶|HBDH|羟丁酸脱氢酶|α-HBDH','可随部分 LDH 同工酶活性增加而升高；缺乏器官特异性。',null,'hbdh ld hbD2')
add('腺苷脱氨酶|ADA','部分肝脏炎症时可升高，单项特异性有限。',null,'ada','','仅限血清；不能按胸水或腹水 ADA 解读。')
add('淀粉酶|AMY|血清淀粉酶','胰腺炎、唾液腺疾病或肾清除下降。','长期胰腺损伤伴分泌不足等。','am liv8','35–135 U/L')
add('脂肪酶|LIPS|LIP','胰腺炎、胆道疾病或肾功能减退。','慢性胰腺损伤或胰腺外分泌功能不足。','lip')
add('超氧化物歧化酶|SOD',non,non,'sod2 sod3','','不同标本、检测方法及同工酶的结果不能直接比较。暂不自动推断病因。')
add('C反应蛋白|CRP|C-反应蛋白','感染、炎症或组织损伤；单项不能定位病灶。','低值通常不提示疾病，也不能排除早期炎症。','cr ch','≤6.0 mg/L','不适用于超敏 CRP 的心血管风险分层。')
for(const n of ['C3','C4'])add('补体'+n+'|'+n,'可随急性炎症反应升高。','可见于免疫复合物相关消耗或先天补体缺陷。','comp','','需同时查看 C3、C4 及临床情况。')
add('血清淀粉样蛋白A|SAA|血清淀粉样A蛋白','急性感染、炎症或组织损伤时可升高。','低值通常缺乏单独诊断意义。','saa')
group=2
add('尿微量白蛋白|MALB|UALB|尿白蛋白','肾小球白蛋白漏出、发热、感染或剧烈运动；浓缩尿可影响浓度。','尿液稀释或白蛋白排出少。','urine','','浓度与尿白蛋白/肌酐比值不是同一项目。')
add('尿β₂微球蛋白|U-B2M|NB2-M|尿β-2微球蛋白|尿β2-微球蛋白','近端肾小管重吸收受损等。','酸性尿中降解可造成假低，请核对标本处理。','b2')
add('尿液尿酸|U-UA|尿尿酸','浓缩尿或尿酸排出增加；需核对饮食及采集时长。','稀释尿或尿酸排出减少。','urate urcr','','随机尿浓度不能套用 24 小时尿排泄量区间。')
add('尿肌酐|UCR|U-CREA','尿液浓缩或肌酐生成量较高。','尿液稀释或肌肉量少。','urcr renal','','随机尿和定时尿的量纲不同。')
add('尿白蛋白/肌酐比值|UACR|ACR|malb/ucr|尿微量白蛋白/尿肌酐比值|尿白蛋白肌酐比','肾小球损伤、剧烈运动、发热或尿路感染等。','排泄较少时比值可低，通常不据此提示疾病。','urine','','需核对 mg/g 与 mg/mmol；单次升高不能确认持续性白蛋白尿。')
add('尿N-乙酰β-D-氨基葡萄糖苷酶|N-NAG|U-NAG|尿NAG|尿N-乙酰β-D-氨基葡糖苷酶','近端肾小管受损时尿酶活性可增加。',null,'nag nag2','','酶活性浓度和按尿肌酐校正后的比值需要不同参考区间。')
group=3
add('血清无机磷|IP|磷|血磷|无机磷','肾排磷减少或细胞大量破坏。','摄入或吸收不足、磷转入细胞或肾脏丢失。','phos li6 d','0.85–1.51 mmol/L','透析评估应结合钙、磷、PTH 的连续变化。')
add('血镁|MG|镁|血清镁','肾排泄减少或含镁制剂影响。','消化道丢失或部分利尿剂影响。','mg li6','0.75–1.02 mmol/L')
add('血清铁|FE|血铁','铁负荷增加或近期补铁。','缺铁、炎症或慢性病。','iron2 li6','男 10.6–36.7，女 7.8–32.2 μmol/L')
add('铁蛋白|FER|SF|血清铁蛋白','炎症、肝病或铁负荷增加。','铁储备不足，需关注慢性失血等。','fer kd','','结合 TSAT 与炎症状态；铁蛋白高不等同于铁过量。')
add('转铁蛋白饱和度|TSAT','铁负荷较高或近期静脉补铁。','铁缺乏或炎症导致铁利用受限。','iron2 kd iron','','核对百分数及采血时间，不自动给出补铁建议。')
add('转铁蛋白|TRF','缺铁时可代偿性升高。','炎症、营养不足或肝合成减少。','iron2 tsat2 ch','2.0–3.6 g/L')
add('甲状旁腺激素|PTH|iPTH|全段甲状旁腺激素','慢性肾病继发性甲状旁腺功能亢进、低钙或维生素 D 缺乏。','甲状旁腺功能减退、术后或高钙对分泌的抑制。','pth d','','透析患者的治疗评估依赖具体测定法上限、钙磷和变化趋势。')
add('血清β₂微球蛋白|B2-MG|血β2微球蛋白|血清β2-微球蛋白','肾脏清除减少、炎症或部分血液系统疾病。',null,'serum ch','18–59 岁 1.0–2.3；60–79 岁 1.3–3.0 mg/L','仅适用血清，不能用作透析清除率或尿液指标。')
add('尿素氮|BUN|血尿素氮','肾清除下降、脱水、蛋白分解或消化道出血。','蛋白摄入不足、肝合成减少或透析清除后。','bg renal','','应区分透析前后、尿素氮与尿素及其单位。')
const timing='这是透析疗效指标，不适用健康人参考区间。应核对透析方式、采血时点与计算方法，不自动判断治疗是否达标。'
add('单次透析尿素清除指数|spKt/V|单次Kt/V','清除率较大、透析时间较长或尿素分布容积较小。','实际透析时间较短、通路或清除效率问题。','adequacy2 adequacy','',timing+'须与 eKt/V、标准化周 Kt/V 区分。')
add('尿素下降率|URR|尿素减少率','前后尿素相对差值较大，需排除采血误差。','透析时间缩短、清除效率不足或通路功能问题。','adequacy2 adequacy','',timing)
add('β₂微球蛋白下降率|β2-MG下降率|β2微球蛋白清除率','可能与透析器清除能力较强有关。','可能与膜清除性能或取样条件有关。','dialb2','',timing+'不等同于血清浓度。')
function find(name){
 const key=norm(name)
 if(!key||['PCT','B2-MG','KT/V'].includes(key))return null
 let hits=entries.filter(e=>e.keys.includes(key))
 if(!hits.length){
   hits=entries.filter(e=>e.keys.some(a=>e.keys.some(b=>a!==b&&a+b===key)))
 }
 return hits.length===1?hits[0]:null
}
function standard(e){
 if(!e.reference)return '以本次报告为准，暂无可通用的参考区间。'
 const subject=e.group===0?'成人全血':e.ids.includes('ch')?'18–79 岁血清':'20–79 岁血清'
 return subject+' · '+e.reference+'。仅供查阅，需核实检测方法，不能替代本报告或透析治疗目标。'
}
function notes(e){
 return [['升高',e.high],['降低',e.low],['参考资料',standard(e)],['核对提示',e.note]].filter(x=>x[1])
}
const units={
 HGB:['g/L','g/dL'],HCT:['%','L/L'],PLT:['10^9/L','10^3/μL'],WBC:['10^9/L','10^3/μL'],RBC:['10^12/L','10^6/μL'],
 MCV:['fL'],MCH:['pg'],MCHC:['g/L','g/dL'],MPV:['fL'],'RDW-CV':['%'],'RDW-SD':['fL'],
 K:['mmol/L','mEq/L'],NA:['mmol/L','mEq/L'],CL:['mmol/L','mEq/L'],CA:['mmol/L','mg/dL'],
 CRP:['mg/L','mg/dL'],CREA:['μmol/L','mg/dL'],UACR:['mg/g','mg/mmol','μg/mg'],
 TSAT:['%'],ALB:['g/L','g/dL'],GLU:['mmol/L','mg/dL'],IP:['mmol/L','mg/dL']
}
function unitKey(s){
 return String(s||'').replaceAll('¹²','^12').replaceAll('⁹','^9').replaceAll('³','^3').replaceAll('⁶','^6')
   .normalize('NFKC').replace(/[ ×*]/g,'').replaceAll('μ','u').replace(/l$/,'L')
}
function assess(row,judge){
 const e=find(row.name),u=unitKey(row.unit)
 if(e?.note.startsWith(timing))return {abnormal:judge({...row,range:''}).abnormal,review:true,label:'透析指标 · 待专科核对'}
 const allowed=e?.code.endsWith('%')?['%']:e?.code.endsWith('#')?units.WBC:units[e?.code]
 const recognized=/^(?:%|(?:[munpfk]?g|[munp]?mol|[munp]?Eq|[munp]?U|IU|[munp]?kat|10\^(?:3|6|9|12)|L)\/(?:L|dL|mL|uL|g|kg|mmol|mol)|fL|pg|mL\/min(?:\/1\.73m2)?)$/.test(u)
 const wrong=allowed?!allowed.some(x=>unitKey(x)===u):u&&!recognized
 const missing=!u&&!['A/G','AST/ALT','spKt/V'].includes(e?.code)
 const badName=!String(row.name||'').trim()
 const result=judge(row)
 if(wrong||missing||badName){
   const flagOnly=judge({...row,range:''})
   return {abnormal:flagOnly.abnormal,review:true,label:(flagOnly.abnormal?'原单有标记 · ':'')+(badName?'项目':u?'单位不符':'缺少单位')+'待核对'}
 }
 return result
}
function explain(box,row,result){
 box.replaceChildren()
 const e=find(row.name)
 const put=(t,s)=>{const el=document.createElement(t);el.textContent=s;box.append(el);return el}
 const title=put('summary',e?'查看参考资料与高低原因':'核对说明')
 title.style.color='#0065cf'
 if(!e){put('p','未能唯一匹配项目。请核实项目全名、标本和单位；仅对原单明确区间作数值比较，不推测病因。');return}
 put('strong',e.name+' · '+e.code)
 put('p',result.review?'数据待核对，以下仅为一般资料，不对本次结果归因。':'请先核实名称、标本、数值和单位。以下是可能因素，不构成诊断。')
 for(const [k,v] of notes(e))put('p',(k==='升高'?'↑ ':k==='降低'?'↓ ':'')+k+'　'+v)
 if(typeof Medicines!=="undefined")Medicines.attach(box,e,row,result,title)
 const src=document.createElement('details')
 const label=document.createElement('summary');label.textContent='资料出处';src.append(label)
 for(const id of new Set(e.ids)){
   const p=document.createElement('p');p.textContent=refs[id].join(' · ');p.style.overflowWrap='anywhere';src.append(p)
 }
 box.append(src)
 if(typeof ExtraLabs!=="undefined")ExtraLabs.attach(box,e,row)
}
return {find,entries,groups,refs,standard,notes,norm,unitKey,assess,explain}
})()

// Use only text nodes in dynamic content. All notes and source titles are local.
function clinicalIndex(root,links=false){
 const create=(parent,tag,text)=>{
   const el=document.createElement(tag)
   if(text!==undefined)el.textContent=text
   parent.append(el);return el
 }
 const search=create(root,'input');search.type='search';search.placeholder='输入项目名称或代码，如 血钾、HGB'
 search.setAttribute('aria-label','搜索检验项目');search.autocomplete='off'
 const notice=create(root,'p','参考资料仅供核对，不能用于诊断或自行调整治疗。先确认标本、方法、单位及透析前后时点。健康成人区间不等于透析目标。')
 const extras=typeof ExtraLabs!=='undefined'?ExtraLabs:null
 if(extras)extras.setup(root)
 const result=create(root,'div')
 function source(parent,id){
   const [title,url]=LabNotes.refs[id]
   if(links){const a=create(parent,'a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.display='block';a.style.marginBottom='8px'}
   else{const p=create(parent,'p',title+' · '+url);p.style.overflowWrap='anywhere'}
 }
 const render=()=>{
   result.replaceChildren()
   const q=LabNotes.norm(search.value)
   let count=extras?extras.catalog(result,q):0
   LabNotes.groups.forEach((group,i)=>{
     const items=LabNotes.entries.filter(e=>e.group===i&&e.keys.some(k=>k.includes(q)))
     if(!items.length)return
     count+=items.length
     create(result,'h3',group+' · '+items.length)
     for(const e of items){
       const item=create(result,'details')
       item.style.cssText='padding:9px 0;border-bottom:1px solid #ddd'
       create(item,'summary',e.name+'  '+e.code)
       item.ontoggle=()=>{
         if(!item.open||item.children.length>1)return
         for(const [k,v] of LabNotes.notes(e)){
           const p=create(item,'p')
           create(p,'strong',k+'　')
           create(p,'span',v)
         }
         if(extras)extras.attach(item,e)
         const d=create(item,'details');create(d,'summary','依据与来源')
         for(const id of new Set(e.ids))source(d,id)
       }
     }
   })
   if(!count)create(result,'p','未收录此名称，请按报告原文咨询检验科。')
 }
 search.oninput=render;render()
 const info=create(root,'details');create(info,'summary','编写说明与延伸阅读')
 create(info,'p','资料版本 2026-12-23。教材公开目录用于分类，参考数值摘编自列明版本的卫生行业标准。可能因素依据所列资料整理，并非完整鉴别诊断，尚未经过本院临床审核。')
 for(const id of ['book','henry','lab','kd','d'])source(info,id)
}
