# 透析随访 · 安卓离线版

Android 9 及以上实验版。使用 Android 系统 WebView 显示应用内页面，Java 调用随包分发的 ML Kit 中文图像文字识别模型。无需 Node 服务器、Ollama、云端账号或运行时模型下载。首轮识别及 RapidOCR 单格重读在本地完成。可选的云端复核需要网络，未提供云同步和患者数据库。请先用虚构材料测试。手写识别、不同手机兼容性和设备性能未经实机验证。

## 手机使用

1. 在仓库 Actions 的 Android offline APK 中打开成功构建，从 Artifacts 下载 DialysisReader-offline，解压后安装调试 APK。没有成功构建时无法从此处下载。不同构建可能使用不同调试签名，更新前先导出需要保留的数据。
2. 选版式后拍照或从手机本地选图。保持纸面水平、竖直，无透视歪斜。长图上、下单分两次选择，保留照片，先完成并保存第一单再切换。版式为预设坐标，不能自动分单。
3. 展开区域调整。数据框只含数据行，列边界分别对齐结果、单位、参考区间的左边界。无独立单位栏可把单位起点与参考区间起点设为相同数值。版式差异大时请分栏裁成独立图片再识别。取消数字序号勾选后按左列到右列、上到下生成顺序号。核对原件总项数、末行及每行配对。按原件检查小数点、剂量、上下箭头与区间，无范围时不自动判断。
4. 随访版式分别调整基本信息及首列七行，按固定比例切格。手写可能误读或空白，务必对照原图手动核对。
5. 所有结果只在页面暂存。切换页面、退出或进程回收可能丢失。导出的 JSON 是明文且不含原图。只保存到获准的本地目录。系统相机、文件选择器或第三方键盘可能有各自的同步设置。

## 错字重读与可选 AI

- 整表用随包 ML Kit 定位文字。点某行的「框选重读 · RapidOCR / AI」，选择具体字段，拖动框选一个单元格。点「RapidOCR 本地重读」即可离线运行 RapidOCR 发布的 PP-OCRv4 中文识别模型。采用自写的 Android ONNX Runtime 推理与 CTC 解码，不依赖 Python 运行环境。没有移植 RapidOCR 的全页检测流水线。
- 可选云端复核仅开放七行随访和检验字段。四项基本信息不提供此入口。先检查裁图，拖动涂黑敏感部分。脱敏由操作者负责，不会自动判断遮挡是否完整。若无法确认请仅在本地处理。
- 使用经授权、支持图片输入和 Chat Completions 格式的 HTTPS 地址（包括 /v1/chat/completions 路径）、准确模型 ID 和自己的 API Key。请勿将密钥填入代码或提交到仓库。每次发送前需重新勾选和确认。裁图重新编码，不包含原文件元数据。请求包含模型 ID、单格图像和内置提示词，凭据放在 Authorization 请求头。模型仅返回候选值，必须主动采用才会替换。拒绝或失败不会自动重试。关闭页面清空密钥。服务商有可能保存请求或产生费用。
- 提示词见 src/main/assets/prompts.json。模型需返回含字符串 value 和布尔 uncertain 的 JSON。uncertain 为 true 或响应不符合要求时保留原值。核对剂量、小数点、单位和上下箭头。
- 依赖来源：[RapidOCR](https://github.com/RapidAI/RapidOCR)、[RapidOCR ONNX Runtime 1.4.4](https://pypi.org/project/rapidocr-onnxruntime/1.4.4/)、[PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR)、[ONNX Runtime](https://github.com/microsoft/onnxruntime)。构建时校验 PyPI 包摘要。公开分发前请核对上游模型和依赖许可。

## 构建和测试

在仓库根目录使用 JDK 17、Gradle 8.9、Android SDK 35。首次构建需联网下载依赖。可用 Android Studio 打开 android 文件夹，并保留上级目录中的 lab.mjs。

~~~sh
python3 android/prepare.py
node android/test.mjs
gradle -p android assembleDebug
~~~

输出位于 android/build/outputs/apk/debug/。如需手动触发，在 GitHub 的 Actions 选择 Android offline APK，然后选择 Run workflow。应用声明 INTERNET 权限以支持可选的云端复核。真机验收时先开启飞行模式再首次启动，分别试拍照、选图、核对和导出。脚本测试只验证版式和规则，不包含真实图像推理或 Android 编译。
