# DialysisReaderApp（透析随访 Android App）

完整可直接打包成 Android APK 的工程，内置新版精工 Apple 风格界面（零外部 CDN 依赖、`localStorage` 自动保存、支持系统相册选图与物理返回键）。

## 云端一键打包 APK（无需本机安装 JDK / Android SDK）

1. 将本目录推送到任意 GitHub 仓库的 `main` 分支：
   ```powershell
   git init
   git add .
   git commit -m "init DialysisReaderApp"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 打开 GitHub 仓库的 **Actions** → **Build Android APK**，等待约 2 分钟构建完成。
3. 在构建详情底部的 **Artifacts** 下载 **`DialysisReader-APK`**，解压即可得到 `app-debug.apk` 安装到 Android 手机。

## 本地打包 APK（如已安装 JDK 17 + Android SDK 35 + Gradle 8.11）

```powershell
gradle assembleDebug
```

输出路径：`app/build/outputs/apk/debug/app-debug.apk`
