# 周边游行程助手

面向周末/节假日临时周边游的大学生的一站式桌面应用：目的地检索、附近推荐、景点与出行建议、AI 行程生成、评价口碑、收藏与地图导航。数据全部保存在本地 SQLite，无需账号、无需后端服务器。

## 技术栈

| 层 | 技术 | 用途 |
| --- | --- | --- |
| 桌面壳 | Electron 28 | 可安装桌面应用，承载主进程与窗口 |
| 前端 | React 18 + Vite 5 + React Router 6 | 界面与路由（hash 路由，兼容 file:// 加载） |
| 地图 | Leaflet 1.9 | 打点、当前位置与轨迹连线（瓦片失败可降级） |
| 本地数据库 | better-sqlite3 9（SQLite） | 六张表的本地读写，无远程数据库 |
| AI 适配层 | OpenAI 兼容 chat/completions | 行程生成与口碑归纳（未配置密钥时自动降级为本地模板） |

## 开发环境安装

前置要求：Node.js 18+（推荐 20.x），并已安装 npm。国内环境建议为 Electron 与原生模块配置镜像：

```powershell
# 1. 安装依赖（原生模块 better-sqlite3 会按 Electron ABI 重建）
$env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
npm install

# 2.（可选）配置环境变量：复制 .env.example 为 .env 并填写真实值
#    .env 已被 .gitignore 忽略，不会入库
```

> 说明：`postinstall` 会执行 `electron-builder install-app-deps`，自动按当前 Electron 版本重建 better-sqlite3 原生二进制。若重建失败，可手动执行：
> `npm rebuild better-sqlite3 --runtime=electron --target=28.0.0 --dist-url=https://npmmirror.com/mirrors/electron/`

## 启动

```powershell
# 开发模式：并行启动 Vite 与 Electron
npm run dev
```

## 打包

```powershell
# 1. 构建渲染进程产物（输出到 src/renderer/dist）
npm run build:renderer

# 2. 打包应用（Windows 下生成 NSIS 安装包 + 便携版 exe，输出到 release/）
npm run build:electron
```

打包产物：
- `release/*-setup.exe`：NSIS 安装包（可选安装目录）
- `release/*-portable.exe`：便携版，免安装直接运行

打包配置位于 `package.json` 的 `build` 字段：渲染进程产物、主进程、preload、数据访问层、data 目录占位一并打入；`asarUnpack` 白名单 `**/*.node` 确保 better-sqlite3 原生二进制随包携带。

## 数据库文件位置

- 默认落在系统用户数据目录 `app.getPath('userData')` 下的 `travel.db`（Windows 为 `%APPDATA%\travel-companion-desktop\travel.db`），由主进程启动时自动创建，首次运行写入演示种子数据。
- 可通过环境变量 `DB_PATH` 覆盖为其它路径。
- 数据库文件与 `.env` 均已由 `.gitignore` 忽略，不提交本地数据与密钥。

## 已知限制

- **真实打包需在本机执行**：当前交付环境无法完成 electron-builder 的安装与打包，`package.json` 中已保留可执行的打包配置与命令，请在本机运行 `npm run build:electron` 验证。
- **真实 AI 密钥未接入**：AI 行程生成与口碑归纳已实现调用与解析逻辑，但未配置 `AI_API_KEY`；未配置时自动退回本地模板/仅展示评分统计，不影响使用。
- **路线为静态连线**：攻略轨迹仅按天串联景点节点，不接入真实路线规划、路况与预计车程。
- **示例评价为演示数据**：内置评价均为课程演示数据（`source='示例'`），非真实用户反馈。
- **未实现**：图片上传（占位）、攻略导出、用户登录/个人主页、真实地图 POI 搜索。
- 如需自定义 Windows 安装图标，请在 `build.win.icon` 指定 `.ico` 文件。
