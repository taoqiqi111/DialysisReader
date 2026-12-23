# 血透知识库

两套 Android 工程共用本目录。患者版在患者详情、化验录入弹层显示复核提示，离线版在结果列表上方显示。进入「查阅原文与导入资料」，选择本地 JSON 文件。文件包含完整的 DOCX 和索引，请按原文的保密等级管理。导入后保存在当前 WebView 的本地存储，未加密，清除应用数据会移除导入。只导入可信资料。与旧版共用的化验和用药数据仅保留在未分配工作区，不按猜测分配给任何患者。

## 本地生成

在仓库根目录、独立 Python 3.12 环境中运行以下命令。输出文件须尚不存在。

```sh
python -m pip install -r knowledge/requirements.txt
python knowledge/prepare.py /private/reference.docx /private/knowledge.json
node knowledge/test.mjs /private/knowledge.json
```

Docling 解析表格结构，Word XML 提供可追溯的正文段落。段号包括空段和表格单元格中的段落。检索不包含图中文字、页眉页脚或自动编号，复杂表格、上下标、图片请回看原件。资料包包含原件的 Base64 和 SHA-256，可检测原件损坏，不能证明来源或索引真实性。最大文件大小 3 MB。

仅在本机私有构建时传入以下参数。不要公开上传资料包、带原文的 APK 或构建缓存。两种构建使用各自原有 Android 开发环境。

```sh
gradle -p dialysis-app -PprivateKnowledge=/private/knowledge.json assembleDebug
python android/prepare.py
gradle -p android -PprivateKnowledge=/private/knowledge.json assembleDebug
```

普通构建使用空的内置包，安装后可导入。切换内置包前先移除应用中手动导入的旧包。GitHub Actions 不允许传入私有包。

## 规则与引用

- [Traceable CDS](https://github.com/toddegray/traceable-cds) 的 TypeScript 规则引擎在 WebView 离线运行。执行 sh knowledge/build.sh 重建浏览器包，需 Node 22.5 以上。脚本固定提交，使用 noble 哈希库替换 Node 专用接口，许可证随包分发。未引入示例预测模型。
- Hb 规则仅供开发验证。原型在低于 100 g/L 时显示复核清单，60 g/L 及以下显示紧急提示。此分级为演示参数，未经临床验证。评估项目参考 [KDIGO 2026 血透贫血流程图](https://kdigo.org/wp-content/uploads/2026/03/KDIGO-2026-Anemia-Guideline-Central-Illustration-1-Hemodialysis.pdf)。文档段落仅作检索展示，不将文档的阈值或剂量自动执行。检验结果需核对身份、采样时间、单位和原件。其他主题提供检索，不作自动诊断。
- [RAGFlow](https://github.com/infiniflow/ragflow) 需另行部署并准备已完成索引的授权数据集。选择主题，点击 RAGFlow 检索，在原生窗口填写 HTTPS 服务根地址、单个数据集 ID 及 API Key。确认后调用 POST /api/v1/retrieval，展示最多五条原文及文档和分块标识。此接口不上传本地文件、患者数据或自由输入内容。密钥不写入 WebView。无服务时仍可本地搜索。既有云 OCR 的发送和配置逻辑独立。
- 在项目根目录运行 node knowledge/test.mjs 检查规则，传入包路径可额外验证私有构建数据。Check.java 是独立 JVM 冒烟测试，使用编译后的 RagSearch、org.json JVM 实现及 Android SDK 类路径。上线前需要独立临床审核、真实接口测试、签名构建与设备验收。
