# Fish-book · Reader 融合版

一个以 **Fish-book** 为体验主题、以 **Reader** 为在线书源内核的本地优先桌面阅读器。

它保留 Fish-book 的轻松、低调和“摸鱼”气质，同时直接复用 Reader 成熟的 Rust/Tauri 引擎：
在线书源、并发搜索、发现书海、目录与正文解析、换源、缓存、书源编辑与 Legado 规则兼容都不是演示数据，
而是真实可用的桌面能力。

![Fish-book 首页工作台](docs/fish-book-dashboard.png)

![Fish-book 摸鱼工具箱](docs/fish-book-tools.png)

![Fish-book 极简阅读模式](docs/fish-book-reader.png)

![Fish-book 小说阅读器设置](docs/fish-book-settings.png)

## 项目定位

| 来源项目 | 在本项目中承担的职责 |
| --- | --- |
| [3529/fish-book](https://github.com/3529/fish-book) | 产品主题、信息架构、深色蓝调视觉、侧栏工作台、固定字数极简阅读方式与摸鱼工具理念 |
| [hadc188/reader](https://github.com/hadc188/reader) | 在线书源、搜索、发现、目录与正文解析、缓存、备份、同步及完整 Rust/Tauri 内容内核 |

详细融合边界见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

## 功能亮点

### Fish-book 工作台

- 全新左侧导航：首页、书架、发现、摸鱼工具、阅读统计、RSS、设置、打赏支持
- 首页聚合真实书架数量、最近阅读、已启用书源、可发现书源和继续阅读入口
- 顶栏与首页都提供 Reader 多源搜书入口，搜索结果直接回到书架并进入阅读链路
- 默认深色蓝调主题，同时保留日间模式切换
- 窄屏自动收起侧栏并切换为底部导航

### Fish-book 阅读方式

- 独立无边框透明阅读窗：首次使用 `835×279`（与参考截图一致），全局置顶、正文深区域可拖动、可调整宽高、跳过任务栏
- 默认整体不透明度 `0.7`，背景色使用 `rgba(0,0,0,0.4)`，正文为 `16px` 白色微软雅黑、`40px` 固定行距
- 默认每页严格按 `40` 个字符切分；样式与分页数据来自正式版 Fish-book 1.5.2
- 右上角只保留关闭按钮，关闭仅隐藏阅读窗；点击书架后主窗口隐藏，由透明阅读窗接管
- 默认全局快捷键：`Alt+Z` 上一页、`Alt+C` 下一页、`Alt+V` 显示/隐藏阅读窗，均可在设置中重新录制
- 章末自动续到下一章，章首向前翻回到上一章最后一页；全书末尾显示“这本书你已经读完了，针不戳 ~”
- 阅读进度可显示或隐藏，并可切换居左/居右：`0%–100%`
- 鼠标悬停在进度百分比上时显示当前章节与进度：`第 N 章 · 43%`，移出自动隐藏
- 可选“显示小说原格式”：关闭时折叠空白，开启时按 `pre-wrap` 保留换行与缩进
- 可选“开启鼠标滚轮翻页”：开启后正文区域不再拖动，可拖动进度文字移动窗口
- 自动翻页：`0.5–999` 秒/页，开始后后台定时翻页，快捷键翻页仍可正常使用
- 字体样式可选并支持刷新字体库
- 窗口位置、宽高可记忆；可一键恢复初始窗口
- 分享配置和加载配置均使用正式版同款 `lz-string` URI 压缩格式
- 漫画书源、图片书和 PDF 仍使用 Reader 原有阅读器，其余文字书籍进入 Fish-book 阅读窗

### Fish-book 阅读设置

侧栏“设置 → 小说阅读器”按正式版还原：

- 每页字数：`5–500`，默认 `40`，带 `推荐40 / 100 / 200 / 300 / 400 / 500` 刻度
- 字体颜色、背景色及对应颜色值输入
- 整体透明度：`0.1–1`，默认 `0.7`，带“极致体验”标记
- 背景透明度：`0–1`，默认 `0.4`，带“极致体验”标记
- 字体大小：`12–30`，默认 `16`
- 字体间距：`0–20`，步进 `0.5`
- 行距：`16–120`，默认 `40`
- 允许调整宽高、显示小说原格式
- 显示阅读进度、居左/居右显示进度
- 开启鼠标滚轮翻页
- 自动翻页间隔与开始/停止
- 字体样式选择与刷新字体库
- 开启窗口位置/宽高记忆、恢复初始窗口
- 恢复默认设置、分享我的配置、加载配置
- 底部提示条：“支持调整‘背景透明度’，调整为 0，则只显示文字（推荐），支持鼠标滚轮翻页”

### 书源与发现：完整 Reader 引擎

- 导入、新增、编辑、批量测试、远程订阅和同步更新 Legado JSON 书源
- 多书源并发搜索，按书名与作者聚合结果，支持继续搜索和分页
- 发现书海、书籍详情、目录获取、换源、登录调试和原始响应查看
- 章节缓存、离线内容、阅读进度、书签和自动更新
- CSS、JSONPath、XPath、正则和 JavaScript 解析规则
- Reader 原有本地 TXT、EPUB、PDF 内容解析，以及 RSS、WebDAV、统计与备份能力

### 摸鱼工具箱

- 迷你模式：置顶小窗、自动记忆尺寸
- 老板键：全局快捷键隐藏或恢复窗口
- 无边框窗口：配合桌面背景与透明度降低存在感
- 书源控制台快捷入口与当前快捷键总览
- 以上开关均调用真实桌面命令，不是静态展示

### 隐私与内容边界

- 不需要账号，没有项目自建云端
- 书架、进度、书源、缓存与配置默认保存在本机
- 不内置书源，也不提供或推荐任何第三方内容
- 请只导入自己拥有合法使用权的书源与本地书籍

## 界面

核心页面：

- `#/dashboard`：Fish-book 首页工作台
- `#/shelf`：书架与搜索结果
- `#/explore`：发现（书源推荐与分类浏览）
- `#/tools`：摸鱼工具箱
- `#/stats`：阅读统计
- `#/rss`：RSS 订阅
- `#/support`：上游项目与致谢
- `#/reader`：Fish-book 极简阅读页（进入时隐藏桌面侧栏）

## 技术架构

```text
Fish-book desktop shell (Vue 3 + TypeScript)
├── AppSidebar / AppTopBar        Fish-book 导航与搜书入口
├── DashboardView                 阅读工作台
├── ToolsView                     迷你模式 / 老板键 / 无边框
├── SupportView                   上游致谢与内容原则
├── FishBookReaderView            Fish-book 固定字数翻页与阅读设置
└── Reader views & stores         书架、发现、正文获取、统计、RSS
                    │ Tauri IPC / custom protocol
                    ▼
Reader Rust core (src/, desktop/src-tauri/)
├── 书源规则与 JavaScript 运行时
├── 搜索、发现、目录、正文获取和换源
├── 本地 TXT / EPUB / PDF 解析
└── 本地存储、缓存、WebDAV 与窗口能力
```

## 开发

环境要求：

- Node.js 22 或兼容 Vite 8 的更新版本
- Rust stable
- Tauri v2 对应平台的系统依赖

```powershell
# 前端依赖与开发
cd frontend
npm install
npm run dev
npm run build
npm test

# 桌面应用
cd desktop
npm install
npm run dev
```

也可在仓库根目录执行 Rust 检查：

```powershell
cargo check -p reader-desktop -j 4
cargo test -j 4
```

## 目录

```text
fish-book/
├── frontend/                 Vue 3 桌面界面
│   └── src/
│       ├── components/       Fish-book 外壳与 Reader 业务组件
│       ├── views/            工作台、书架、书源、工具、Fish-book 阅读页
│       ├── stores/           Pinia 状态
│       └── api/              Tauri / HTTP 传输层
├── desktop/                  Tauri v2 桌面壳
├── src/                      Reader Rust 核心
├── tests/                    Rust 行为与兼容性测试
├── docs/                     融合架构与上游资料
└── scripts/                  构建辅助脚本
```

## 更新策略

本项目的 GitHub 仓库为 <https://github.com/Eyelicy/fish-book-reader>。

- 推送 `v*` 标签会触发 GitHub Actions，仅构建 Windows x64 安装包与便携包并上传到 GitHub Release
- 应用启动时默认自动检查本仓库的 Latest Release，也可在“设置 → 检测更新”中手动检查
- “检测更新”直接展示当前 Release 的更新内容，“更新日志”从 GitHub Releases 动态读取
- 更新后首次启动自动展示 What's New，说明当前版本的主要变化
- 发现新版本后可应用内下载、校验并自动安装，更新源不会指向 Reader 上游仓库
- Windows 会自动区分 NSIS 安装版与便携 ZIP
- 可在设置中关闭“自动检查更新”，或忽略某个版本

## 上游与许可

- Fish-book：<https://github.com/3529/fish-book>
- Reader：<https://github.com/hadc188/reader>
- Legado（Reader 所兼容的阅读生态）：<https://github.com/gedoor/legado>

本项目保留上游 MIT 许可文本，详见 [`LICENSE`](LICENSE)。Reader 原始说明保存在
[`docs/READER_UPSTREAM.md`](docs/READER_UPSTREAM.md)。
