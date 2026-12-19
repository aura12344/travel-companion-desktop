# 提交前查漏清单

> 代码实现已达标，本文仅列「提交前你本人需在本机完成」的动作，逐项打勾即可。

## 一、本机真实打包验证

```powershell
npm run build:renderer
npm run build:electron
```

- [ ] `release/` 里生成安装包（`*-setup.exe`）与便携版（`*-portable.exe`）
- [ ] 在另一目录安装/打开验证：1 分钟内能进主流程
- [ ] 重启应用后，收藏、评价、攻略仍在（持久化正常）

## 二、初始化 Git 并按三轮提交、推 GitHub

```powershell
git init

# 第一轮：骨架与数据层（schema、db、repositories、契约、设计骨架）
git add src/main/db src/repositories docs/api-contract.md docs/design.md
git commit -m "第一轮：工程骨架、六张表 schema、数据契约与设计骨架"

# 第二轮：AI 核心与持久化（services、providers、评价/收藏/行程页面、种子数据）
git add src/services src/providers src/renderer/pages/ItineraryPage.jsx src/renderer/pages/ReviewSubmitPage.jsx src/renderer/pages/MyFavoritesPage.jsx
git commit -m "第二轮：数据层与种子数据、IPC 联调、定位附近、AI 行程与持久化、评价收藏与口碑归纳"

# 第三轮：地图导航、视觉统一、轨迹、异常边界、打包与文档
git add src/renderer/components src/renderer/pages src/renderer/stores src/main docs package.json README.md
git commit -m "第三轮：地图打点导航、视觉统一、攻略轨迹、异常边界打磨、打包与文档"

git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```

- [ ] 三轮 commit 已推送到 GitHub
- [ ] 仓库链接已填回 `docs/portfolio.md` 与 `docs/demo-script.md` 占位处

## 三、录制演示视频（必须本人出声）

- [ ] 控制在 3 分钟内，按 `docs/demo-script.md` 的 8 步主线走
- [ ] 包含一个失败场景（定位降级 / 地图失败 / AI 走本地模板兜底，三选一）
- [ ] 结尾展示收藏和攻略重启后仍在
- [ ] 视频链接已填进文档

## 四、接一次真实 AI 密钥（建议，非必须）

- [ ] 配置 `AI_API_BASE` / `AI_API_KEY` / `AI_MODEL`
- [ ] 跑通一次真实 AI 行程与口碑归纳，并录进视频

> 若不接，讲解时需说明：个性化行程编排与口碑标签由 AI 承担，本地模板只是降级备份。

## 五、提交前最后自检

- [ ] 安装包能在本机装好、打开不报错
- [ ] GitHub 仓库能看到三轮 commit
- [ ] `.env`、`node_modules`、`release/`、`*.db` 均未被提交
- [ ] 视频已上传、本人出声、含失败场景
- [ ] 文档里的仓库链接、视频链接、最新截图均已替换占位
- [ ] 能讲清：距离怎么算、六张表关系、AI 输入输出与兜底、评价来源区分、收藏去重
