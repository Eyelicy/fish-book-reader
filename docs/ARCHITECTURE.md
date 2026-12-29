# Fish-book × Reader 融合架构

## 1. 为什么以 Reader 为底座

`3529/fish-book` 的价值主要在体验和气质：隐蔽阅读、低调窗口、轻量侧栏以及“上班摸鱼”场景。
它的原始实现是较小的 Electron + Vue 2 工程，本地 TXT 阅读链路较简单，在线书源、目录解析、
换源、缓存、规则调试等能力基本不在该仓库中。

`hadc188/reader` 则已经提供了完整桌面阅读内核：

- Rust + Tauri v2 单机应用
- Legado 书源规则兼容与 JavaScript 运行时
- 搜索、发现、目录、正文、换源、登录和缓存
- 本地 TXT / EPUB / PDF、RSS、统计、WebDAV 和备份
- Vue 3 可视化书源编辑与调试界面

因此本项目不是把两套 Electron/Tauri 进程硬拼在一起，而是：

> **Reader 只负责在线书源与内容获取；Fish-book 负责整个产品体验，包括桌面外壳、首页、摸鱼工具和实际阅读方式。**

这样避免了双内核、双数据库、双窗口和重复网络栈，也能保证在线书源使用 Reader 的真实实现。

## 2. 模块归属

### Fish-book 主题层

| 文件 | 作用 |
| --- | --- |
| `frontend/src/components/FishLogo.vue` | Fish-book 鱼形品牌标识 |
| `frontend/src/components/AppSidebar.vue` | 左侧工作台导航、主题切换、设置与打赏入口 |
| `frontend/src/components/AppTopBar.vue` | 宽搜索框、在线搜书入口、书源管理入口 |
| `frontend/src/views/DashboardView.vue` | 首页：问候、搜书、继续阅读、统计、快捷入口 |
| `frontend/src/views/ToolsView.vue` | 迷你模式、老板键、无边框、书源控制台 |
| `frontend/src/views/SupportView.vue` | 上游致谢、隐私和内容边界 |
| `frontend/src/views/FishBookReaderView.vue` | Fish-book 独立透明阅读窗：固定字数分页、拖动、滚轮、进度与关闭隐藏 |
| `frontend/src/views/FishBookSettingsView.vue` | 1:1 阅读设置页、快捷键、自动翻页、窗口记忆与配置分享/加载 |
| `frontend/src/utils/fishBookReader.ts` | 正式版默认配置、`lz-string` 配置分享、正文转纯文本与字符切页 |
| `frontend/src/utils/fishReaderWindow.ts` | 从书架打开独立阅读窗并向 Rust 传递书籍上下文 |
| `src/api/commands/fish_reader.rs` | Tauri 阅读窗创建、位置尺寸、全局快捷键与自动翻页 |
| `frontend/src/styles/variables.css` | 深色蓝调设计令牌 |

### Reader 在线书源与内容层

以下能力直接沿用 Reader：

- `frontend/src/views/ExploreView.vue`：在线书源发现
- `frontend/src/views/HomeView.vue`：书架、分组、多源搜索结果
- `frontend/src/stores/reader.ts`：章节获取、目录、换源、正文净化、缓存与进度
- `frontend/src/components/SourceManager.vue` 与 `source-manager/`：书源管理
- `frontend/src/stores/`：书架、书源、发现、RSS 状态
- `src/`：Rust 内核
- `desktop/src-tauri/`：Tauri 桌面壳与本地窗口能力

这些模块只做了品牌文案、路由和主题适配，没有替换 Reader 的搜索或解析实现。
Reader 原生 `ReaderView.vue` 作为上游代码保留，但不再是默认小说阅读页；图片与漫画书、PDF
仍使用 Reader 原有阅读器。

### 阅读数据流

```text
书架 / 搜索结果
      │
      ▼
open_fish_reader_window (Rust)
      ├── 创建 835×279 无边框透明子窗（可缩至 40 高）
      ├── 写入书籍上下文并隐藏主窗口
      └── 应用窗口位置/宽高/可调整状态
                │
                ▼
FishBookReaderView
      ├── Reader readerStore.loadBook() → 目录/章节/净化
      ├── 正文转纯文本 → 按字符数切页
      ├── Alt+Z / Alt+C / Alt+V 全局快捷键
      ├── 滚轮翻页 / 自动翻页 / 原格式开关
      ├── 关闭按钮只隐藏窗口
      └── 阅读进度写回 Reader
```

因此在线书源和正文解析仍完全使用 Reader，而用户看到和操作的阅读体验是 Fish-book。

## 3. 路由与信息架构

| 路径 | 页面 | 来源 |
| --- | --- | --- |
| `/dashboard` | 首页工作台 | Fish-book 新增 |
| `/shelf` | 本地书架 / 搜索结果 | Reader 书架 |
| `/explore` | 在线书源发现 | Reader 发现 |
| `/tools` | 摸鱼工具箱 | Fish-book 新增，调用 Reader 桌面能力 |
| `/settings` | Fish-book 阅读设置 | 正式版 v1.5.2 设置项与行为还原 |
| `/stats` | 阅读统计 | Reader |
| `/rss` | RSS 订阅 | Reader |
| `/support` | 致谢与项目说明 | Fish-book 新增 |
| `/reader` | 默认文字阅读页 | Fish-book 阅读方式 + Reader 内容与进度 |
| `/fish-reader` | 独立透明阅读窗 | Fish-book 独立窗口 + Reader 内容 |

根路径 `/` 重定向到 `/dashboard`；旧 `/home` 路径重定向到 `/shelf`。

## 4. 导航适配

- 窗口宽度不小于 960px：显示左侧 Fish-book 侧栏，隐藏底部导航
- 窗口宽度小于 960px：隐藏侧栏，恢复底部导航
- 阅读页和迷你模式：不显示桌面侧栏，让正文或小窗获得完整空间
- 打开文字书籍时隐藏主窗口，只显示无边框透明阅读窗；关闭后从托盘恢复主界面
- Web 精简模式：维持 Reader 原有只读移动阅读入口，不展示桌面专属工作台

## 5. 数据与安全边界

- 数据由 Reader 原有本地存储、SQLite 与数据目录管理，没有新增远程服务
- Fish-book 首页统计只读取现有 Pinia store，不创建第二份书架数据
- 搜书使用 `shelfStore.startSearch()`，随后跳转 `/shelf` 进入 Reader 搜索流程
- Fish-book 阅读配置单独保存在 `fish-book-reader-config-v3`，书架和正文仍只有 Reader 一份数据
- 配置默认值与正式版 Fish-book 1.5.2 对齐：40 字、0.7 整体透明度、0.4 背景透明度、16px 字号、40px 行距
- 配置分享使用与正式版相同的 `lz-string` URI 压缩格式
- 翻页只更新 Reader 的章节进度，不创建第二套章节或书架数据库
- 迷你模式、老板键、无边框通过 `appStore` 调用 Tauri 命令
- 在线内容与书源由用户自行导入，项目不内置来源

## 6. 更新策略

应用更新源绑定到本项目仓库 `Eyelicy/fish-book-reader`：

- GitHub Actions 在 `v*` 标签推送后构建 Windows、macOS、Linux 安装包并发布 Release
- 构建时通过 `FISH_BOOK_UPDATE_REPO` 将实际仓库注入 Rust 更新服务
- 启动时默认检查本项目 Latest Release，支持手动检查、关闭自动检查、忽略版本
- 下载后校验文件大小、格式与 Windows 便携包结构，再执行安装或便携替换
- 不再检查 Reader 上游版本，避免上游安装包覆盖 Fish-book 功能

## 7. 后续演进建议

1. 将 Fish-book 专属页面与阅读器拆为独立主题包，降低未来同步 Reader 内核的成本。
2. 为 `DashboardView`、`FishBookReaderView`、路由守卫和响应式导航补充端到端桌面测试。
3. 后续为 Windows、macOS 发布包配置代码签名与公证。
4. 增加可选的“工作模式”预设，用一次点击组合迷你模式、无边框、主题和老板键。
5. 若需要真正打赏渠道，应接入项目维护者自己的合法收款页面，而不是伪造二维码。
