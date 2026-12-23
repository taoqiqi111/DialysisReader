# 血透药品手册

2026-12-23 编写的离线核对资料，待药师审核。按通用名或成分组合编排 127 条，覆盖血透相关用药、合并症用药和通路处理药物，共 14 类。选目没有按某家医院的使用频率排名。有些品种可能受地区、适应证、剂型或肾功能限制。不能据收录情况判断适合某位患者。

## 在手机或本地网页使用

1. 展开「药品手册」。直接输入药名、英文名、已收录别名或分类，也可选择下拉分类。输入完整检验名称或代码（例如血钾、HGB）查看相关条目。搜索结果为候选项，请对照药盒确认成分、盐型、剂型与规格。
2. 在化验单核对页，展开异常行的「查看参考资料与高低原因 · 用药核对」，再展开「相关用药核对」。药品按类别排列，点开单条可查看核对要点和资料线索。
3. 原单区间、箭头、单位、名称有疑问时先更正。编辑后按新数据重算，不能从检验结果推断患者已用某药。列表同时包含治疗相关药、可能影响指标的药和需监测该指标的药。列表的先后不代表优先级。

| 检验项目 | 用药核对范围 |
|---|---|
| HGB、HCT、MCV | 促红治疗、补铁或营养补充记录，按项目分别关联 |
| FER、TSAT、FE | 铁剂、部分含铁磷结合剂 |
| IP、CA、PTH | 磷结合剂、钙剂、维生素 D 类或拟钙剂 |
| K、NA、MG、CO2 | 电解质、利尿剂、心血管及酸碱相关用药等 |
| GLU | 胰岛素、部分口服降糖药和葡萄糖输注 |
| PLT 降低 | 肝素类、利奈唑胺 |
| CK 或 ALT 升高 | 部分他汀类 |

仅挂接检验引擎判为异常、无需复核且单位符合规则的行。正常、歧义、箭头冲突、缺少区间等不挂接。PLT 升高、CK 或 ALT 降低不套用相反方向的提示。药品手册不修改原判读、OCR、患者数据或导出内容，也不调用云端。

## 资料边界

本版采用人工编写的中文短条目，没有整体复制商品名库或中外说明书库。原研药社区库抽查发现商品名错配，未整库导入。示例规格是包装标示，不能用作剂量。未提供自动选药、剂量调整、透析清除率、补量建议或完整相互作用审查。实际使用请核对具体产品的最新版批准说明书、本院药品目录和药师意见。

- 选目与专题参考包括[国家医保目录](https://www.nhsa.gov.cn/art/2025/12/7/art_104_18970.html)、[国家卫健委血液净化标准操作规程](https://www.nhc.gov.cn/wjw/c100175/202111/0f854f7e65cf49bebd930a0f95c8efad/files/1645425894461_83578.pdf)、[KDIGO 贫血](https://kdigo.org/wp-content/uploads/2026/03/KDIGO-2026-Anemia-Guideline-Key-Takeaways-for-HCPs.pdf)、[CKD-MBD](https://kdigo.org/wp-content/uploads/2023/05/KDIGO-CKD-MBD-Quick-Reference-Guide-June-2022-Updated.pdf)、[糖尿病](https://kdigo.org/wp-content/uploads/2022/10/KDIGO-2022-Clinical-Practice-Guideline-for-Diabetes-Management-in-CKD.pdf)以及卡片内列出的专科资料。专题资料不覆盖所有单品。
- 9 条规格示例来自[烟台](https://www.yantai.gov.cn/art/2025/8/25/art_43245_3286075.html)及[济宁](https://dlrk.jining.gov.cn/art/2026/4/28/art_91842_2879444.html)的公开药品表。[依特卡肽商品名线索](https://www.nhsa.gov.cn/attach/Ypsnsp2025/YPSW202500293/YPSW202500293%28ppt%29.pdf)来自医保申报资料。
- 12 条记录附美国 DailyMed 具体标签索引。链接为来源文本，未打包第三方标签全文，不会自动访问。地区不同的产品不能直接套用。

## 维护与验证

- Android 与网页共享 android/src/main/assets/labdata/medlist.js。分组行以 # 开头。每个药品占一行，六列依次为中文名、英文名、检索词、剂型举例、核对提示、空格分隔的检验代码。保持 UTF-8，字段内禁用竖线、反引号和模板插值。
- Android 首次文字搜索按需建立内存 SQLite 索引，仅存静态药品名称和检索词，查询使用绑定参数，关闭页面所属 Activity 时释放。网页端及原生索引不可用时由本地 JavaScript 查询。搜索词不写入数据库。
- medicines.js 定义项目方向、单位限制、专题来源与界面。更新应同步复核中文名称、别名、检验代码、单位与具体来源，标注审核日期及修订版本。
- 在根目录运行 node medicines-test.mjs，需要 Python 3 的 sqlite3 模块。该测试包括 127 条索引、模拟界面、17 项方向检查、原生查询 SQL 及回退路径。另运行 node integration-test.mjs、node clinical-test.mjs、node lab-test.mjs、node android/test.mjs、node smoke.mjs。软件测试不代表医学审核或真机验证。
