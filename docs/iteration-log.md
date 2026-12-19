# 迭代记录

> 三轮迭代：① 骨架与本地数据 → ② AI 核心与持久化 → ③ 异常兜底、界面统一与打包。

## 总览

| 轮次 | 目标 | 主要产出 | 修改原因 | 效果 |
| --- | --- | --- | --- | --- |
| 第一轮 | 工程骨架、表结构、契约与设计骨架 | 目录结构、六张表 schema、repository 方法签名、接口契约文档、设计文档骨架 | 首日搭建基础 | 已验证：可安装、可启动、数据层就绪 |
| 第二轮 | AI 核心与持久化 | 数据层实现 + 种子数据、IPC 三页联调、定位与附近推荐、AI 行程生成与持久化、评价录入与收藏、口碑归纳 | 把骨架落成可读写、可交互的完整功能 | 已验证：六页主流程可跑通 |
| 第三轮 | 异常兜底、界面统一与打包 | 地图打点与导航、视觉规范统一、攻略轨迹、异常边界打磨、打包与文档 | 补齐地图与导航、统一视觉、打磨边界与交付 | 已验证：全流程走查无断点，build 通过 |

---

## 第一轮：工程骨架与本地数据

**目标**：搭建可运行的三层架构，确定数据模型与接口契约，为后续功能打底。

**主要产出**：

- 目录结构：`src/main`（主进程）、`src/preload`（桥接）、`src/renderer`（React 前端）、`src/services` / `src/repositories` / `src/providers`（分层数据访问与适配）；
- 六张表 schema：destinations / attractions / best_time_tips / itineraries / reviews / favorites（`src/main/db/schema.sql`）；
- 数据库连接单例（`src/main/db/connection.js`），外键约束开启；
- repository 方法签名 + 统一返回结构 `{ code, message, data }`；
- 接口契约文档 `docs/api-contract.md`、设计文档骨架 `docs/design.md`。

**修改原因**：先定边界再写代码，避免后续返工；统一返回结构与命名约定，保证主进程/渲染进程联调顺畅。

**效果**：`npm run dev` 可启动空应用，数据层与契约就绪。

## 第二轮：AI 核心与持久化

**目标**：把骨架落成可读写、可交互的完整功能，打通检索 → 详情 → 行程 → 评价 → 收藏主线。

**主要产出**：

- 数据访问层实现（各 repository 实现 + `toCamelCase` 转换）+ 种子数据（3 目的地 / 10 景点 / 6 出行建议 / 14 条示例评价，幂等写入）；
- IPC 联调三页（首页、目的地详情、景点详情）；
- 定位与附近推荐（useGeolocation 四态 + 默认城市降级 + Haversine 距离排序）；
- AI 行程生成与持久化（aiProvider + templatePlanner 兜底 + itineraries 入库）；
- 评价录入与收藏（createReview / addFavorite / removeFavorite）；
- 口碑归纳（getReviewSummary：本地统计 + AI 归纳）。

**修改原因**：第一轮只有骨架没有数据，无法验证交互；引入本地模板兜底，保证无 AI 密钥也能出结果。

**效果**：六页主流程可跑通，数据可持久化，重启后仍在。

## 第三轮：异常兜底、界面统一与打包

**目标**：补齐地图与导航，统一视觉，打磨异常边界，完成可交付的打包与文档。

**主要产出**：

- 地图打点与导航（MapView + navigationProvider 高德/百度/腾讯 URI）；
- 视觉规范统一（全局 CSS 变量、蓝白地图风格、字号层级、栅格与组件样式）；
- 攻略轨迹（itinerary.content.items 回填坐标，地图串联连线 + 时间轴双向联动）；
- 异常边界打磨（AI 失败/超时/解析失败、口碑不足、content 解析失败、写操作失败、定位四态、瓦片失败、非法路由等）；
- 打包与文档（electron-builder 配置 + README + portfolio + ai-usage + demo-script）。

**修改原因**：地图与导航是「周边游」场景的关键能力；视觉不统一影响观感与课程验收；异常路径不处理会在真实使用中崩溃或丢数据。

**效果**：全流程走查无断点，`vite build` 通过，控制台无未捕获错误。

---

## 设计与成品的差异及原因

- 设计阶段多处为「占位 / 待定」（空状态、错误提示位置、地图实现、视觉规范细节），成品阶段全部落地为可运行实现；
- 差异主要来自「范围取舍」：AI 真实调用受密钥限制，最终以「本地模板兜底」为默认可用路径；路线轨迹仅做静态连线，未接真实路线规划（明确列为范围外）。

## 可追溯的提交分组建议

建议按三轮分三次提交，使提交记录对应迭代：

```powershell
# 0. 初始化仓库（首次）
git init
git add -A
git commit -m "初始化：周边游行程助手 工程骨架"
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main

# 第一轮：骨架与本地数据
git add -A
git commit -m "第一轮：工程骨架、六张表 schema、数据契约与设计骨架"

# 第二轮：AI 核心与持久化
git add -A
git commit -m "第二轮：数据层与种子数据、IPC 三页、定位附近推荐、AI 行程与持久化、评价收藏与口碑归纳"

# 第三轮：异常兜底、界面统一与打包
git add -A
git commit -m "第三轮：地图打点与导航、视觉规范统一、攻略轨迹、异常边界打磨、打包与文档"
```

> 提交前请确认 `.gitignore` 已忽略 node_modules、构建产物、`data/*.db` 与 `.env`，且不包含任何密钥与真实用户数据。
