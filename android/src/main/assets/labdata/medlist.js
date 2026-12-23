// Offline editorial index. Category headers carry the topic reference and review context.
// Fields: name, English, aliases, example form, review note, lab codes.
const medicineText=`
#肾性贫血|anemia|核对红细胞生成相关治疗和血红蛋白趋势，结合血压、铁状态及近期失血记录。
重组人促红素α|Epoetin alfa|促红素 EPO ESA 依泊汀α|注射剂|核对实际制剂、单位和血压记录，留意血栓风险。|HGB HCT
重组人促红素β|Epoetin beta|依泊汀β EPO ESA|注射剂|核对促红素种类和给药途径，记录通路情况。|HGB HCT
达依泊汀α|Darbepoetin alfa|达贝泊汀 ESA|注射剂|长效促红细胞生成药，注意微克与其他制剂的单位差异。|HGB HCT
甲氧聚二醇重组人促红素β|Methoxy polyethylene glycol-epoetin beta|CERA ESA|注射剂|核对上次注射日期，避免遗漏院外长效制剂记录。|HGB HCT
罗沙司他|Roxadustat|HIF-PHI|胶囊|口服肾性贫血用药，核对与铁剂、磷结合剂的服用间隔。|HGB
#铁剂与造血营养|anemia|核对补充记录和铁状态。静脉铁须关注输注反应，铁蛋白也受炎症影响。
蔗糖铁|Iron sucrose|静脉铁|注射剂|核对输注时间与采血时间，留意低血压及过敏反应。|HGB FER TSAT FE
右旋糖酐铁|Iron dextran|静脉铁|注射剂|核对具体制剂与既往严重过敏反应史。|HGB FER TSAT FE
羧基麦芽糖铁|Ferric carboxymaltose|静脉铁|注射剂|关注低磷血症相关记录，尤其反复输注时。|HGB FER TSAT FE
异麦芽糖酐铁|Ferric derisomaltose|静脉铁|注射剂|核对总铁量、输注记录和过敏史。|HGB FER TSAT FE
葡萄糖酸铁钠|Sodium ferric gluconate|静脉铁|注射剂|记录输注时血压和不适，核对累计补铁量。|HGB FER TSAT FE
硫酸亚铁|Ferrous sulfate|口服铁|片剂|记录胃肠反应及与其他口服药的间隔。|HGB FER TSAT FE
琥珀酸亚铁|Ferrous succinate|口服铁|片剂|核对每片元素铁含量，区分铁盐重量。|HGB FER TSAT FE
富马酸亚铁|Ferrous fumarate|口服铁|片剂|核对是否同时使用含铁复方制剂。|HGB FER TSAT FE
多糖铁复合物|Polysaccharide iron complex|口服铁|胶囊|核对元素铁含量和消化道耐受性。|HGB FER TSAT FE
叶酸|Folic acid|维生素B9|片剂|用于叶酸补充，合并贫血时同时核对维生素 B12 检查。|HGB MCV
维生素B12|Cyanocobalamin|氰钴胺|注射剂|用于维生素 B12 补充，核对具体钴胺素成分。|HGB MCV
#磷结合剂|bone|核对餐次、合用口服药与钙磷变化。不同磷结合剂的相互作用和服法有差异。
碳酸司维拉姆|Sevelamer carbonate|司维拉姆 降磷药|片剂或散剂|非钙磷结合剂，需核对肠梗阻史与吞咽困难。|IP
碳酸镧|Lanthanum carbonate|降磷药|咀嚼片|核对是否为咀嚼剂型，关注消化道症状。|IP
醋酸钙|Calcium acetate|降磷药|胶囊或片剂|含钙磷结合剂，核对其他钙来源。|IP CA
碳酸钙|Calcium carbonate|钙剂 降磷药|片剂|核对用途是补钙还是结合磷，并记录总钙摄入。|IP CA
枸橼酸铁|Ferric citrate|柠檬酸铁 降磷药|片剂|含铁磷结合剂，核对并用铁剂和铁状态。|IP FER TSAT
蔗糖羟基氧化铁|Sucroferric oxyhydroxide|降磷药|咀嚼片|含铁磷结合剂，核对剂型和胃肠耐受性。|IP
#维生素D与甲旁亢|bone|核对矿物质及骨代谢治疗，结合钙、磷与 PTH 的连续变化。
骨化三醇|Calcitriol|活性维生素D3|软胶囊或注射剂|活性维生素 D，核对合用钙剂和高钙记录。|CA IP PTH
阿法骨化醇|Alfacalcidol|α骨化醇|软胶囊|维生素 D 类似物，核对制剂含量和血钙。|CA IP PTH
帕立骨化醇|Paricalcitol|维生素D受体激动剂|注射剂|用于继发性甲旁亢管理，核对给药途径与 PTH 趋势。|CA IP PTH
胆钙化醇|Cholecalciferol|维生素D3|滴剂或胶囊|补充维生素 D，区分国际单位与活性制剂的微克标示。|CA
西那卡塞|Cinacalcet|拟钙剂|片剂|拟钙剂，核对低钙记录和相关不适。|CA PTH
依特卡肽|Etelcalcetide|旁必福 拟钙剂|注射剂|静脉拟钙剂，核对透析记录及其他拟钙剂使用史。|CA PTH
#电解质与酸碱|potassium|回顾电解质处理记录、透析时点和容量变化。急性异常应由医疗团队及时评估。
环硅酸锆钠|Sodium zirconium cyclosilicate|SZC 降钾药|口服散剂|钾结合剂，核对低钾、水肿和其他口服药的间隔。|K
聚苯乙烯磺酸钙|Calcium polystyrene sulfonate|降钾树脂|口服散剂|离子交换树脂，核对便秘或肠道疾病史。|K
聚苯乙烯磺酸钠|Sodium polystyrene sulfonate|降钾树脂|散剂|核对钠负荷、胃肠道风险与并用药。|K
帕替罗默|Patiromer|降钾药|口服散剂|钾结合剂，关注低镁记录和口服药间隔。|K MG
碳酸氢钠|Sodium bicarbonate|小苏打|片剂或注射剂|酸碱平衡相关用药，区分口服、静脉与透析液记录。|CO2 NA
葡萄糖酸钙|Calcium gluconate|钙剂|注射剂|核对适应场景、静脉通路与外渗记录。|CA
氯化钙|Calcium chloride|钙剂|注射剂|核对元素钙含量，不能与葡萄糖酸钙按体积直接替换。|CA
氯化钾|Potassium chloride|KCl 补钾|缓释片或注射剂|高风险电解质，核对残余排钾、给药途径与血钾。|K
氯化钠|Sodium chloride|NaCl 生理盐水|注射剂|核对浓度，区分管路冲洗与实际输入的液体量。|NA
葡萄糖|Dextrose|葡萄糖注射液|注射剂|核对浓度、输注时间及采血部位。|GLU
#透析抗凝与通路|hd|核对抗凝方式、通路处理及出血记录。封管、体外循环和全身给药需分开记录。
肝素钠|Heparin sodium|普通肝素 UFH|注射剂|核对血小板变化、出血及肝素相关血小板减少史。|PLT
依诺肝素钠|Enoxaparin sodium|低分子肝素|注射剂|核对抗凝用途、肾功能和蓄积风险。|PLT
那屈肝素钙|Nadroparin calcium|低分子肝素|注射剂|核对抗 Xa 活性单位和注射器标示。|PLT
达肝素钠|Dalteparin sodium|低分子肝素|注射剂|核对体外循环与其他抗凝记录，注意出血。|PLT
亭扎肝素钠|Tinzaparin sodium|低分子肝素|注射剂|核对实际品种与活性单位，不同低分子肝素不能直接替换。|PLT
枸橼酸钠|Sodium citrate|柠檬酸钠|溶液|核对局部抗凝或封管用途，局部抗凝需另核对离子钙。|
阿加曲班|Argatroban|直接凝血酶抑制剂|注射剂|核对肝功能、凝血监测方式及专科抗凝方案。|
尿激酶|Urokinase|溶栓药|注射剂|核对通路溶栓史、操作时间与出血记录。|
阿替普酶|Alteplase|rt-PA 溶栓药|注射剂|区分导管再通和全身溶栓，核对具体适应证。|
鱼精蛋白|Protamine sulfate|硫酸鱼精蛋白|注射剂|肝素拮抗药，核对肝素品种、时间及过敏史。|
#血压与心率|safe|回顾透析前后血压、心率以及给药时间。不能据此自行停服透析日用药。
氨氯地平|Amlodipine|络活喜 苯磺酸氨氯地平 CCB|片剂|钙通道阻滞剂，记录踝部水肿及血压变化。|
硝苯地平|Nifedipine|CCB|缓释片或控释片|核对缓释、控释和普通剂型，避免仅凭成分替换。|
非洛地平|Felodipine|波依定 CCB|缓释片|核对缓释剂型及合并用药。|
尼卡地平|Nicardipine|CCB|注射剂|核对静脉降压期间的血压和心率记录。|
地尔硫䓬|Diltiazem|地尔硫卓 CCB|片剂|关注心率和房室传导，核对其他减慢心率药物。|
维拉帕米|Verapamil|CCB|片剂|核对心率、便秘和药物相互作用。|
美托洛尔|Metoprolol|倍他乐克 β受体阻滞剂|片剂或缓释片|核对酒石酸盐和琥珀酸盐剂型及心率。|
比索洛尔|Bisoprolol|康忻 博苏 β受体阻滞剂|片剂|记录心率偏慢和透析中低血压情况。|
卡维地洛|Carvedilol|β受体阻滞剂|片剂|核对体位性低血压和心率变化。|
拉贝洛尔|Labetalol|β受体阻滞剂|片剂或注射剂|区分口服维持和静脉降压记录。|
阿替洛尔|Atenolol|β受体阻滞剂|片剂|核对肾功能、透析时点和心率。|
多沙唑嗪|Doxazosin|α受体阻滞剂|片剂|核对用药用途，关注起立时头晕。|
特拉唑嗪|Terazosin|α受体阻滞剂|片剂|关注体位性低血压和跌倒记录。|
可乐定|Clonidine|中枢性降压药|片剂或贴剂|核对贴剂更换及漏用情况，关注反跳性高血压。|
米多君|Midodrine|升压药|片剂|核对使用场景和卧位血压，不能当作常规降压药。|
#肾素血管紧张素系统|safe|核对血压和血钾变化，留意合并补钾、含钾盐及重复用药。
缬沙坦|Valsartan|代文 ARB|胶囊或片剂|核对是否同时记录含缬沙坦的复方制剂。|K
厄贝沙坦|Irbesartan|安博维 ARB|片剂|核对单方与含利尿剂的复方，留意高钾。|K
氯沙坦|Losartan|氯沙坦钾 ARB|片剂|核对合用升钾药物及血压。|K
替米沙坦|Telmisartan|ARB|片剂|核对合用降压药和透析前后血压。|K
坎地沙坦酯|Candesartan cilexetil|ARB|片剂|核对合用保钾药及血压变化。|K
奥美沙坦酯|Olmesartan medoxomil|ARB|片剂|核对血钾和持续腹泻记录。|K
沙库巴曲缬沙坦钠|Sacubitril valsartan|ARNI|片剂|复方心衰相关用药，核对 ACEI 使用时间与重复成分。|K
贝那普利|Benazepril|ACEI|片剂|关注干咳、血管性水肿史和血钾。|K
依那普利|Enalapril|ACEI|片剂|核对肾功能相关给药记录和低血压。|K
培哚普利|Perindopril|ACEI|片剂|核对盐型和标示含量，留意血钾。|K
福辛普利钠|Fosinopril sodium|ACEI|片剂|核对干咳、血压和合用保钾药。|K
赖诺普利|Lisinopril|ACEI|片剂|核对透析与用药时间以及血钾。|K
#利尿与容量管理|safe|核对残余尿量、干体重、血压与电解质。无尿和少尿需分别评估。
呋塞米|Furosemide|速尿 袢利尿剂|片剂或注射剂|核对尿量变化和听力相关不适。|K NA MG
托拉塞米|Torasemide|Torsemide 袢利尿剂|片剂或注射剂|核对给药途径和容量变化。|K NA MG
布美他尼|Bumetanide|袢利尿剂|片剂或注射剂|核对利尿反应，不同袢利尿剂不可按毫克直接替换。|K NA MG
螺内酯|Spironolactone|保钾利尿剂 MRA|片剂|透析患者需专科复核高钾风险与适用性。|K
#血糖管理|diabetes|回顾进餐、透析及血糖监测时间，尤其注意低血糖和不同胰岛素的混淆。
人胰岛素|Regular human insulin|普通胰岛素 短效胰岛素|注射剂|区分短效、预混和长效制剂，核对单位与浓度。|GLU
门冬胰岛素|Insulin aspart|速效胰岛素|注射剂|核对进餐时间及是否为预混制剂。|GLU
赖脯胰岛素|Insulin lispro|速效胰岛素|注射剂|核对注射笔浓度和餐时记录。|GLU
谷赖胰岛素|Insulin glulisine|速效胰岛素|注射剂|核对餐时记录及透析中进食情况。|GLU
甘精胰岛素|Insulin glargine|长效胰岛素|注射剂|核对基础胰岛素浓度和夜间低血糖。|GLU
地特胰岛素|Insulin detemir|长效胰岛素|注射剂|核对基础胰岛素记录和空腹血糖。|GLU
德谷胰岛素|Insulin degludec|长效胰岛素|注射剂|核对长效制剂名称、浓度和上次给药时间。|GLU
利格列汀|Linagliptin|DPP-4|片剂|核对单方或复方和其他降糖药，注意低血糖。|GLU
西格列汀|Sitagliptin|DPP-4|片剂|核对肾功能分级对应的处方规格。|GLU
#心血管与抗栓|safe|核对心血管病史、合并抗凝治疗及不良反应。透析患者适用性需个体评估。
阿司匹林|Aspirin|拜阿司匹灵 抗血小板|肠溶片|核对抗血小板用途和胃肠道出血史。|
氯吡格雷|Clopidogrel|抗血小板|片剂|核对冠脉介入史、合并抗栓及抑酸用药。|
替格瑞洛|Ticagrelor|抗血小板|片剂|关注出血和呼吸困难记录。|
华法林钠|Warfarin sodium|口服抗凝|片剂|核对 INR、出血史及近期新增抗感染药。|
阿托伐他汀钙|Atorvastatin calcium|立普妥 调脂|片剂|核对肌肉不适和可能影响代谢的并用药。|CK ALT
瑞舒伐他汀钙|Rosuvastatin calcium|可定 调脂|片剂|核对当地说明书的重度肾损害限制和肌肉症状。|CK ALT
普伐他汀钠|Pravastatin sodium|调脂|片剂|核对肾功能限制和肌痛记录。|CK ALT
依折麦布|Ezetimibe|调脂|片剂|核对是否与他汀合用及复方成分。|
硝酸甘油|Nitroglycerin|硝酸酯|舌下片或注射剂|核对使用途径、血压以及与 PDE5 抑制剂的相互作用。|
单硝酸异山梨酯|Isosorbide mononitrate|硝酸酯|片剂或缓释片|核对缓释剂型及透析中低血压。|
#感染与抗微生物药|infection|核对病原、过敏史、残余肾功能和透析方式。间歇血透和连续治疗的给药方案不能互套。
万古霉素|Vancomycin|糖肽类|注射剂|核对血药浓度采样相对于给药和透析的时间。|
替考拉宁|Teicoplanin|糖肽类|注射剂|核对负荷阶段与维持阶段，记录浓度监测。|
头孢唑林|Cefazolin|头孢菌素|注射剂|核对给药时间、透析间隔和过敏史。|
头孢曲松|Ceftriaxone|头孢菌素|注射剂|核对肝肾功能及含钙输液配伍限制。|
头孢他啶|Ceftazidime|头孢菌素|注射剂|核对给药间隔及新出现的意识异常。|
头孢吡肟|Cefepime|头孢菌素|注射剂|核对肾功能和透析时点，警惕神经毒性。|
哌拉西林他唑巴坦|Piperacillin tazobactam|青霉素类|注射剂|核对两种成分的标示量、输注时间和钠负荷。|
美罗培南|Meropenem|碳青霉烯类|注射剂|核对透析方式及是否合并丙戊酸类药物。|
亚胺培南西司他丁|Imipenem cilastatin|碳青霉烯类|注射剂|核对肾功能限制、透析计划和惊厥史。|
利奈唑胺|Linezolid|噁唑烷酮类|片剂或注射剂|核对疗程、血小板趋势及合并促血清素药物。|PLT
左氧氟沙星|Levofloxacin|喹诺酮类|片剂或注射剂|核对肾功能调整及口服时与铁钙制剂的间隔。|
莫西沙星|Moxifloxacin|喹诺酮类|片剂或注射剂|核对 QT 间期延长风险及合并用药。|
阿奇霉素|Azithromycin|大环内酯类|片剂或注射剂|核对心律失常史及其他延长 QT 间期药物。|
庆大霉素|Gentamicin|氨基糖苷类|注射剂|核对血药浓度和听力、平衡相关症状。|
氟康唑|Fluconazole|抗真菌|胶囊或注射剂|核对给药与血透的相对时间及华法林等并用药。|
阿昔洛韦|Acyclovir|抗病毒|片剂或注射剂|关注肾清除下降后的蓄积和意识异常。|
恩替卡韦|Entecavir|抗乙肝病毒|片剂|核对透析日安排、既往用药与肝功能随访。|
奥司他韦|Oseltamivir|抗流感病毒|胶囊|区分预防和治疗目的，核对透析方式。|
#疼痛与神经症状|pain|核对镇静、跌倒及药物蓄积风险，注意复方药中重复成分。
对乙酰氨基酚|Acetaminophen|Paracetamol 扑热息痛|片剂|解热镇痛，核对复方感冒药中相同成分和肝病史。|
加巴喷丁|Gabapentin|神经病理性疼痛|胶囊|经肾清除，核对透析时点及嗜睡、步态不稳。|
普瑞巴林|Pregabalin|神经病理性疼痛|胶囊|核对肾功能相关用药安排，关注眩晕、水肿。|
利多卡因|Lidocaine|局麻药|外用制剂或注射剂|核对局部麻醉或其他用途，区分浓度和途径。|
#消化系统|safe|核对胃肠症状、药物间隔及疗程，注意复方成分。
奥美拉唑|Omeprazole|PPI 抑酸药|肠溶胶囊|核对抑酸疗程和氯吡格雷等并用药。|MG
泮托拉唑|Pantoprazole|PPI 抑酸药|肠溶片或注射剂|核对长期抑酸记录及低镁情况。|MG
埃索美拉唑|Esomeprazole|艾司奥美拉唑 PPI 抑酸药|肠溶片|核对用药时长、低镁记录与并用药。|MG
法莫替丁|Famotidine|H2受体拮抗剂 抑酸药|片剂|核对肾功能相关用药间隔与意识状态。|
乳果糖|Lactulose|渗透性泻药|口服溶液|区分便秘或其他用途，关注腹泻和容量变化。|
聚乙二醇4000|Macrogol 4000|PEG4000 渗透性泻药|散剂|核对是否含电解质，记录溶解用水量。|
昂丹司琼|Ondansetron|止吐药|片剂或注射剂|核对心电图及电解质异常相关风险。|
`
