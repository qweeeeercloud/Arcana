# ARCANA · 你的第二大脑

把知识放进一间你记得住的房间。下次想不起一个词、一条公式或一个概念时，沿着熟悉的路走一遍，看看哪件物品能唤起你的记忆。

**[打开记忆殿堂](https://qweeeeercloud.github.io/Arcana/)** · 手机扫码即用，无需安装或登录。

<a href="https://qweeeeercloud.github.io/Arcana/"><img src="docs/arcana-qr.png" width="180" height="180" alt="扫码进入 ARCANA 记忆殿堂"></a>

网页版的卡牌和进度只保存在当前浏览器。换设备前，可从右上角宝箱导出收藏册 JSON，再到新设备导入。房间布局和游戏进度不会随收藏册迁移。

## 从显微镜开始

在实验室里，试着上下拖动显微镜的调焦旋钮。等视野清晰了，你能看出两把钥匙的齿形有什么不同吗？这个辨别细微差异的动作，就是英语单词 **distinguish** 的意思。

ARCANA 是一座可以动手探索的像素风记忆殿堂。你可以把单词、数学公式和材料学概念做成图鉴卡，沿着寝室、书房、教室和实验室里的熟悉路线，给每张卡选一个落脚点。复习时，先看物件、回想它的动作，再翻开卡片核对答案。

![ARCANA 像素实验室，显微镜位于左侧实验台上](public/art/pixel/lab.webp)

收藏册和记忆路线保存在本机。你也可以导出离线版，或把图文笔记归档到 Obsidian。

## 在电脑上运行完整版

双击 `start-palace.bat`，或在 PowerShell 运行启动器。需要 Node.js 24。首次运行按需安装依赖与构建，默认打开 `http://127.0.0.1:3188`。

```powershell
.\launch-palace.ps1
```

使用 `-Port 38188` 指定端口，`-NoBrowser` 只启动服务。更新后先退出旧服务，再用 `-Build` 重新构建。开发时运行 `npm run dev`，打开 Vite 输出的本机地址。

## 像素殿堂

界面统一使用浅色像素风。右上角可暂停场景动效、切换音效。动效默认尊重系统的减少动态效果设置。偏好和游玩进度保存在当前浏览器、当前地址下，和收藏册 JSON 分开。中文标题使用随项目提供的 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，[许可文件](public/fonts/fusion/OFL.txt)和[插画说明](docs/palace-art.md)均可离线查看。

- 「进入殿堂」打开排在首位的房间。点房间图可直接进入对应的互动场景。按 `/` 可搜索全馆，在收藏册和卡组内则搜索当前列表。
- 拖动房间顶部标签或首页房间卡片即可排序，两处同步保存。触屏在首页拖左上角六点手柄，键盘聚焦标签后按 `Alt` 加左右方向键。房间内的地点桩顺序不变。
- 点窗户左侧换天气，右侧换昼夜。点物件查看词条，点「图鉴」直达详卡。在教室黑板上拖动写字，右键拖动或使用板擦擦除，支持撤销。笔迹保存在当前浏览器。
- 用 `npm run study` 生成离线单文件 `output/ARCANA-像素自习室.html`。离线版的标签顺序单独保存在浏览器。
- 跨对话添加知识时，可在本项目说「把这个知识点做成现有地图上的互动机关」。独立机关保存在项目的 `src/client/study/palaceData.ts` 和对应交互组件里，关闭试放词卡也能使用。

## 游艺厅

1. 「镜像配对」可选全部藏品或指定卡组，按难度抽取最多 3、4 或 6 对。图鉴用数字键 1–6，释义用 Q、W、E、R、T、Y，也可以直接点牌。单张牌闪现 0.8 秒后自动盖回，等它盖回再选另一类牌。配对成功后两张保持翻开，错配时只显示第二张并自动盖回。通关后自动对齐牌面和释义，错配过的牌可以单独重练。
2. 每配成一对计 1 枚金币，通关时统一发放，基础奖励最多 6 枚，零失误额外获得 2 枚。在 M 先生的杂货铺选购道具，每次使用消耗一件。引路灯指引下一步，时光沙漏预览 5 秒，回溯羽消除本局一次失误，磁力环自动配一对牌。
3. 徽章、玩伴、布景和通关乐曲永久解锁，可在「已拥有」里随时更换。徽章仅影响游艺厅的配对牌背。

金币、背包和最佳成绩保存在当前浏览器的本机站点中，不包含在收藏册备份里。游戏不会修改卡牌难度。

## 图标与启动入口

网页图标、应用清单和 Windows 快捷方式共用 [彩虹像素 A 母版](public/pixel-a.svg)。在项目根目录执行 `npm run icons` 可重新生成 SVG 兼容入口、多尺寸 ICO 和 PNG。以下命令同步当前桌面上已指向此项目启动器的快捷方式，保留原参数，将旧的默认快捷方式名称更新为 Arcana。

```powershell
.\scripts\sync-shortcut.ps1
```

## 收藏册与备份

ARCANA 保留原版卡面、音效、拖放、卡组、星标与个性化难度。从卡牌详情可查看或编辑记忆锚点，进入对应房间。

收藏册、空间与批次分别持久化在 `data/library.json` 和 `data/palace.json`，场景位于 `data/assets/`。页面可手动同步，切回窗口时会自动刷新。右上角宝箱或页脚的「本地档案与备份」可导出包含卡牌、星标、卡组和锚点字段的 JSON，导入兼容原版 v1 和 v2 收藏册备份。有同源的旧浏览器档案时会显示导入入口。展开「历史图文备份」可按批次下载含 Markdown 和 HUD 图片的 ZIP。

## 在对话里使用 M先生

在当前工作区打开 Codex 或 Antigravity 对话。完整协议与批次 JSON 示例见 [AGENTS.md](AGENTS.md)。

| 操作 | 命令 |
| --- | --- |
| 查看空间、路线、卡牌和难度 | `npm run palace -- status` |
| 合成 1280×720 双行 HUD | `npm run palace -- hud --input RAW.jpg --output HUD.jpg --line1 "第一行" --line2 "第二行"` |
| 批量写入锚点与展厅 | `npm run palace -- anchor --file BATCH.json` |
| 写入 Obsidian | `npm run palace -- archive --batch BATCH_ID` |

HUD 命令省略 `--input` 使用氛围底图。批次底图可用本地 PNG、JPEG、WebP，CLI 会生成 JPEG 场景及 HUD。归档命令可加 `--vault PATH` 覆盖本次目标。默认 Vault 为 `D:\obsidian\Literature`。

## 构建手机网页版

在包含首次提交的 Git 仓库中运行 `npm ci` 和 `npm run pages`，将 `dist/pages/` 发布到网站的 `/Arcana/` 路径。构建脚本从首次公开提交读取示例卡库和场景，保留本机的私人档案。编辑锚点、下载历史图文 ZIP 和归档到 Obsidian 需要电脑版。

## 验证

1. `npx tsc --noEmit`
2. `npx tsc -p tsconfig.server.json --noEmit`
3. `npm test`
4. `npm run build`
5. `npm run palace -- status`

在隔离目录试运行时，给服务端和 CLI 设置同一个 `PALACE_DATA_DIR`。本地数据写入若因强制停止留下 `data/.palace-lock`，先退出服务和 CLI 并确认锁内 PID 已退出，再移除该锁目录。下次读取会完成保留在 `data/.palace-transaction.json` 中的提交。
