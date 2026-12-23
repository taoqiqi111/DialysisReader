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

## 医学文库

两套应用首页均有「医学文库」。选择本机 PDF 后保存独立副本（单份上限 128 MB），阅读进度、收藏、摘录和批注保存在当前应用的 WebView IndexedDB，清除数据或卸载可能丢失。请保留源文件。两套应用不共享数据库，系统备份依照设备及应用设置。文件打开密码不保存。

- 原版按屏宽显示。默认连续滚动，点页码跳转，「更多」提供左右翻页、全屏、放大和适宽。支持双指缩放、夜读。部分不嵌字的特殊字体可能显示不同。
- 「目录」优先使用文档书签。没有可用书签时，在本机逐页检查已有文字层的标题编号和字号，不生成全文副本。自动标题可能漏检或误分，可校正标题、层级、页码及页内起点。没有文字层时手动设置章节，无 OCR。
- 展开标题可收藏、跳转、整章或整节入库。范围止于下一个同级或上级标题的起点。同页不同段可有不同坐标。无精确坐标的书签按页顶定位。
- 长按选字再点「摘录」，也可框选页面区域或保存整页。知识摘录支持搜索、分类、批注和关联指标。条目引用同一原件，定位原文时显示高亮。文字顺序受 PDF 编码影响，表格及图片宜用框选。删除文献也会删除其摘录。
- 关联指标用逗号或空格分隔。已填写相应化验值时，在知识库面板展示匹配条目。标签只用于导航。文件及片段不会自动发送给 AI、RAGFlow 或文档转换服务。

### 构建与测试

使用 Python 3.9+。Gradle 的 bundlePdfReader 任务下载固定版本 @embedpdf/pdfium 2.15.1 并验证 SHA-512，将 PDFium、Worker 和许可文本打进 APK。可预先将对应 npm tarball 放入 Gradle 用户目录 caches/dialysis-pdfium-2.15.1.tgz。阅读时无需 CDN。Android System WebView 需要支持 WebAssembly、Blob Worker、IndexedDB 和 Shadow DOM。

在仓库根目录用独立测试环境运行以下命令。测试仅生成临时文献。

```sh
python -m pip install PyMuPDF playwright
python -m playwright install chromium
python knowledge/test_pdf.py
```

测试覆盖两套页面、嵌套书签、无书签标题、图像型 PDF 手动分段、文字选择、区域摘录、整章入库和刷新后回跳。Android 系统文件选择器、触屏与大文档内存压力仍需真机验收。

### 智能阅读

打开文献默认使用「智能阅读」。点击顶部「适宽」可核对完整原页，原页未放大时点「智能」切回。也可以在「更多」里选择原版、智能阅读或文字重排。定位摘录会打开原页并高亮。

智能阅读在 PDFium Worker 内按页分析连续空白、文字坐标和跨栏线条。通栏文字可换行，摘要使用底色，判断为双栏的区域按先左后右的顺序放大显示，图表尽量保持整块。A− / A+ 调整可换行的文字，原图分块按屏宽显示。夜读会同时调整文字与图块。双击独立图块可回到原版查看细节。框选时自动切回原版，已有文字层的段落和分栏可直接选字摘录。

不调用 OCR，不向远端发送文献。无文字层时只按可见区域拆分，无法可靠分栏时保留原页面或图块。此实现沿用现有 PDFium，未捆绑 ReflowPDF 或 MuPDF。每份文献的 smartV1 缓存最多保留 64 页的版面位置和字符索引。文字、数字、上下标、跨栏图表和复杂脚注可能有错位或缺失，请以原版为准。

使用 node knowledge/test_layout.mjs 运行版面测试。knowledge/test_pdf.py 还会检查两套界面的默认模式、中文、图表前后的左右栏顺序、夜读、缩放及右栏选文回跳。
