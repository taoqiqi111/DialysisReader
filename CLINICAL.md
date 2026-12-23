# 检验参考资料 · 2026-12-23

状态为待临床审核的转录辅助原型。Android 与本机网页共享 android/src/main/assets/clinical.js 及 lab.mjs。核对页展开单行说明可看升高、降低、参考资料和出处。项目索引支持按中文名或代码搜索。离线查阅无需调用云端。参考资料不写入患者导出数据。

## 范围

84 个检验及透析相关条目，含血常规 24 项、生化与免疫 42 项、尿检 6 项和透析补充 12 项。42 项列出卫生行业标准中的数值，供查阅。其余保留报告区间及解释边界，不补造数字。健康成年人群数据不作为儿童、孕妇、维持透析患者等人群的个体化治疗目标。

- 数值标记使用本报告的原始结果和同一行区间，按相同单位比较，不使用扩展换算值判定异常。支持双侧区间、单侧界限和常用全角字符。标记不代表与上次相比的变化。
- 原单箭头与区间冲突、缺失或部分单位异常时需复核。单位白名单不能核实所有检测法或发现所有 OCR 错位。没有区间时不使用健康人数据兜底。定性、不等式结果、混合人群区间或无法唯一识别的项目需人工查核。
- 升降因素为一般知识，不能从单个数值推断患者病因。对于无可通用解释的方向，仅提示核对。单次 spKt/V、URR 和 β₂ 微球蛋白下降率留给专科核对。无危急值报警功能。危急值应按本机构流程处理。
- 正式使用前由检验科和肾内科核对适用人群、标本、检测法、单位、区间、危急值及释义，并用脱敏样本验证采血时点、OCR 识别率和复核流程。

## 资料与维护

参考人卫《诊断学》第10版和 Henry’s Clinical Diagnosis and Management by Laboratory Methods 第24版的公开简介与目录作分类参考。没有复制付费教材正文。数字按国家卫健委发布的 WS/T 405—2012、WS/T 404 第 1、2、3、5、6、7、8、9 部分所列版本摘编。释义按公开医学资料整理，包含 MedlinePlus、MSD Manual、Mayo Clinic Laboratories、KDIGO、肾脏基金会及部分研究摘要。研究关联不等于因果。源文件中 refs 字典记录资料名称与地址，条目 ids 指向对应资料。

运行 node clinical-test.mjs、node android/test.mjs、node lab-test.mjs 和 node smoke.mjs。脚本只验证功能，不验证医学知识准确性或实际 OCR 性能。

## 离线扩展资料

在「检验项目与参考资料」内搜索并展开「外部资料」，或从 68 个已关联项目的详情打开「扩展资料」。资料按来源分别计数，存在重叠。只有明确映射的条目支持原有中文别名，其余可按英文名称或收录的代码搜索。外部原因保留英文，未作临床审核。原单标红、患者导出、OCR 和云端授权流程均不依赖外部资料。

- [Clinical Biomarkers](https://github.com/purpledaisy-studio/clinical-biomarkers/tree/6ea7643473318ad34fdbe4da8915d0f50df3de3c) 由 [PurpleDaisy](https://bypurpledaisy.com/) 提供，数据按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。筛选 500 条原文名称、缩写、参考范围及升降因素，重排并关联部分中文项目。因发现不同标题共用相同文献编号，未采用其引文作为临床依据，也未导入优化目标。
- [Health3 Biomarker Extensions](https://github.com/Health3-app/biomarker-extensions/tree/94e87b3dfb498141a7c6c5a8a2ce7b618475085c) 由 Health3 AG 提供，使用 MIT 许可。保留 182 个指标、935 条项目单位记录及 112 个指标的 260 条 in_range 区间，排除 4 条 optimal。保留人群、单位和来源标签。许可全文在「数据来源与许可」中。
- Health3 的 converter.js 以独立作用域加载。仅开放 16 组双向换算，核对正反系数，结果为近似值。带不等号、单位不匹配或未开放的组合均不自动换算。尿素与尿素氮须明确标注，血磷和脂蛋白(a)等未启用换算。测试验证软件行为，不能替代本院审核。

### 复现

按上述固定提交准备一个目录。将 PurpleDaisy 的 biomarkers.json 和许可文件分别命名为 purple 和 purple-license。将 Health3 的 shared/data/biomarkers.json、shared/data/units.json、shared/data/ranges.json、shared/converter.js 和 LICENSE 分别命名为 h3、units、ranges、converter 和 h3-license。项目根目录运行以下命令。应用运行时不下载资料。

```sh
node import-labdata.mjs ../upstream
node integration-test.mjs
node clinical-test.mjs
node lab-test.mjs
node android/test.mjs
node smoke.mjs
```
