# ARCANA × 记忆殿堂 · M先生 (v2.0) 完整设计方案

> 历史方案。现行架构已切换为原版 ARCANA 收藏库与对话中的 M先生，见 [README](../../../README.md) 和 [M先生协议](../../../AGENTS.md)。

**日期**：2026-12-11  
**工作区**：`d:\记忆殿堂`（保留原 `D:\Arcana` 完整不动，作为初始资产来源）  
**分工**：Antigravity 负责架构设计、审核与验收把关；本地 Codex CLI 负责落地实现与测试验证。

---

## 1. 产品愿景与核心定位（Intent & Why）

在 `d:\记忆殿堂` 中构建一个双层一体化的本地知识收藏与记忆宫殿系统——**「ARCANA × 记忆殿堂」**，由用户的老朋友兼私人殿堂总建筑师、藏馆管家 **「M先生 (Mr. M)」**（深灰粗花呢西装、银质怀表、黄铜手杖）全程陪伴管理：

- **微观收藏层（ARCANA 秘典藏馆）**：承接 `D:\Arcana` 的全部既有美学与 **43 件藏品**（20 张「词语秘典」英语卡 + 23 张「材料学」概念卡、原创插画、Cormorant Garamond 字体、纸牌音效与 4 级个人记忆难度），扩展支持 **数学、学术文献、错题复盘** 共五大分类，并以本地文件系统持久存储彻底替代脆弱的浏览器 `localStorage`。
- **宏观记忆层（记忆殿堂 · M先生工坊与展厅）**：M先生作为你的管家与向导，主动盘点藏品中的高难度硬骨头或未入殿新藏品，帮你把 **3～5 个知识点**通过**第一性原理（严禁廉价谐音梗）**锚定到你熟悉的现实生活空间（教室、实验室、寝室等），生成 **16:9 电影感奇观 + 程序精准叠印双行科幻 HUD**，按严格 **「一图一文 · 图上文下」** 导览，合上怀表进行乱序抽测并联动更新卡牌个人难度，最终一键归档到你的 **Obsidian 第二大脑**（`D:\obsidian\Literature`）。

---

## 2. 目标、非目标与反目标

### Goals（必须达成）
1. **M先生管家式藏馆导览（Curator / Butler Role）**
   - 首页由 M先生以老朋友口吻致意，动态播报藏馆现状（总藏品数、各分类数量、`史诗/传说` 待攻克难卡数、已建成现实空间数、最近未抽测/未归档展厅），提供一键行动建议（例如“挑选 3 张传说/史诗卡入殿驯服”）。
   - 在每张藏品详情里，M先生都能以管家口吻介绍这件藏品的来历、核心第一性原理逻辑、所属空间桩位（若已入殿）及复习建议。
   - 支持直接和 M先生对话：询问藏品、让 M先生推荐本轮该记哪 3～5 张、或在共创工坊里调整任意站点的画面意象与解说词。
2. **ARCANA 藏馆完整升级与资产迁入**
   - 启动/初始化脚本从 `D:\Arcana` 导入（或内嵌迁移）全部 **43 张既有知识卡**、原有卡组与原创插画资源（`words/*.webp`、`materials/*-v2.webp`、字体 `cormorant-garamond-latin-500.woff2`、纸牌音效 `card-contact-drop.wav` / `card-shuffle.wav`）到 `d:\记忆殿堂`，原 `D:\Arcana` 目录只读不改。
   - 保留并增强 ARCANA 核心能力：5 大知识分类（`vocab` 词语秘典、`material` 材料学、`math` 数学、`paper` 学术文献、`mistake` 错题复盘）、4 级个人记忆难度（`common` 普通/易记、`rare` 稀有/进阶、`epic` 史诗/较难、`legendary` 传说/挑战）、搜索与多条件叠加筛选（分类/难度/卡组/是否已入殿）、星标、新建/编辑/删除卡牌、卡组管理、纸牌交互微音效开关，以及 **兼容导入旧版 ARCANA JSON 备份**（按 ID/标题去重合并，保留用户自定义修改）。
   - 新增「出征托盘（Palace Tray）」：在藏馆里勾选 **3～5 张藏品**，一键“交由 M先生 编排入殿”。
3. **现实空间档案馆（Palace Atlas）**
   - 创建、编辑、排序多个现实熟悉空间（预置「实验室」「寝室」「教室」模板，用户可自由改名增删）。
   - 每个空间维护一条**单向不交叉的地点桩（Loci）路线**（如 `门口 → 超净台 → 离心机 → 通风橱 → 样品柜`），支持拖拽/上下排序、填写空间感官描述、上传用户自己的实景参考照片，并直观展示每个地点桩当前锚定了哪些藏品。
4. **五大知识类型的第一性原理引擎（零谐音梗）**
   - 严禁任何牵强中文谐音梗，针对 5 类知识提供专属第一性原理生成与校验结构：
     - `vocab`（英语单词）：拉丁/希腊词根拆解 + 原始物理/生物画面 + IPA 音标 + 核心义 + 1 个常见同源词。
     - `material`（材料学概念）：微观结构/物理化学机制 → 奇幻博物馆或科幻宏观奇观 + 典型用途 + 易混淆辨析。
     - `math`（数学公式/定理）：公理/几何直观/推导因果动作 → 可观察物理奇观 + 精确公式表达 + 适用条件。
     - `paper`（学术文献）：核心研究痛点 → 关键方法机制 → 核心结论/贡献 + 可选作者/年份/期刊元信息。
     - `mistake`（错题复盘）：典型思维陷阱触发点 → 第一性原理物理纠偏动作 → 防错铁律。
5. **M先生共创工坊（Blueprint Studio）**
   - 接收来自藏馆勾选的 3～5 张卡，或现场新录入的 3～5 条知识点（支持自动建卡沉淀进藏馆）。超过 5 项时弹出温和防过载提醒（允许用户确认继续）。
   - 选定现实空间与地点桩路线后，M先生生成完整蓝图：开场路线（≤2 句）、逐站地点桩绑定、第一性原理公式、无字 16:9 电影感生图提示词、双行 HUD 文案、3～4 行 M先生解说。
   - 支持出图前**与 M先生对话修改**任意站点，也支持直接内联表单编辑任意字段。
6. **程序化双行科幻 HUD 叠印（零乱码铁律）**
   - 画面比例固定 `16:9`（输出 `1280×720` JPEG）。
   - AI 生图模型严格生成**无文字**的「真实熟悉空间 + 电影级科幻/奇幻视觉奇观」底图（若地点桩上传了实景参考图且使用支持图生图/多模态参考的模型如 Gemini，可一并传入参考）。
   - 后端使用 `@napi-rs/canvas` 在左上角精准叠印半透明科幻玻璃 HUD 铭牌，**严格只渲染两行文字**：
     - 第一行：`编号. 地点桩 | 关键词`
     - 第二行：`词根/底层公式 → 原始意象 · 核心含义`
   - 显式加载 Windows 系统中文字体（按优先级检测 `C:\Windows\Fonts\msyhbd.ttc` / `msyh.ttc` / `simhei.ttf` / `Deng.ttf`，支持设置页覆盖），自动缩放字号与省略截断防止溢出。修改 HUD 文字后秒级重绘，无需重新调 AI 生图。
7. **严格「一图一文 · 图上文下」沉浸展厅 & 怀表抽测**
   - **展厅导览**：顶部显示 M先生 ≤2 句开场与单向路线（`① 地点A → ② 地点B → ③ 地点C`）；正文为单列交错展厅，每站用 `---` 风格黄铜分隔线隔开，上方 16:9 HUD 场景图，紧跟下方 M先生 3～4 行解说（标题行 `**编号. 地点桩 · 关键词 /音标/（核心中文义）**`）。严禁所有图片堆顶部、文字堆底部。
   - **怀表抽测**：点击“合上怀表”进入抽测模式，乱序/倒序抽取 ≤3 题；**严禁剧透**（隐藏关键词、HUD 图与解说，仅展示 `地点桩 + 画面细节`，若画面细节意外含关键词自动掩码为 `***`，提供可选“偷看无 HUD 原图”按钮）。作答后由 M先生简短点评纠偏，并**根据表现建议调整对应 ARCANA 卡牌的个人记忆难度**（用户可一键确认生效）。
8. **Obsidian 第二大脑一键归档**
   - 默认对接 `D:\obsidian\Literature` 的规范目录（在设置页可自由修改，不写死）：
     - 笔记写入：`<vault>/12_learning/记忆殿堂/<空间名>/<YYYY-MM-DD>_<展厅标题>.md`
     - 图片写入：`<vault>/90_assets/记忆殿堂/<地点桩>_<关键词>.jpg`
     - 自动维护空间索引页：`<vault>/12_learning/记忆殿堂/<空间名>_殿堂总览.md`
   - 同时支持**一键导出 ZIP 压缩包**（内含 `.md` 与所有 HUD `.jpg`）及**复制到剪贴板**。
   - Markdown 严格符合 v2.0 规范：
     - YAML 属性：`tags: [记忆殿堂, <空间名>, <知识分类>]`、`created: YYYY-MM-DD`、`space: <空间名>`、`route`
     - 地点桩总览表：`编号 | 地点桩 | 关键词 | 第一性原理公式 | 核心画面`
     - 逐站图上文下正文：`![[地点桩_关键词.jpg]]` + M先生解说（Windows 非法文件名字符自动清洗，保证 Markdown 引用与实际文件名 100% 一致）
     - Spaced Repetition 问答卡片：`Q :: A` 格式（每站生成 1～2 条高质量回想卡）。
9. **开箱即用 + 多模型灵活接入**
   - 支持 **Gemini API**（文本 + 16:9 生图一体化）、**OpenAI 兼容 API**（自定义 Base URL / Key / 文本模型 / 生图模型），以及 **离线/手动兜底模式**（无 Key 时依然内置可完整走通的预置示例展厅 + 一键复制生图提示词 + 拖入本地图片自动叠印双行 HUD + 规则抽测 + Obsidian 完整导出）。

### Non-Goals（本期不做）
- 多用户云同步、账号登录或公网部署。
- 应用内自建复杂 SM-2/FSRS 长期排期引擎（长期间隔复习由 Obsidian Spaced Repetition 插件承接）。
- 原生移动端 App（以桌面浏览器体验为主，保持基本响应式无横向溢出）。

### Anti-Goals（绝对禁止）
- 任何廉价中文谐音梗（Prompt、示例、解说、抽测全链路禁止）。
- 修改或破坏用户原有的 `D:\Arcana` 项目目录，或擅自改动 `D:\obsidian\Literature\18_memory` 共享 AI 记忆目录。
- 让 AI 生图模型直接绘制中文 HUD 导致字体扭曲乱码，或把所有图片堆在顶部、文字堆在底部。
- 将用户知识数据锁在浏览器 `localStorage` 中（全部通过本地后端写入明文 JSON/JPG/MD 文件）。

---

## 3. 备选方案对比与选型结论

1. **双层一体化「ARCANA × 记忆殿堂 2.0」（已选定）**：以 M先生 为统一管家，将 ARCANA 的 43 张藏品与卡牌收藏体验（微观层）和记忆殿堂的空间造景、怀表抽测、Obsidian 归档（宏观层）合二为一，本地文件持久化，不改动原 `D:\Arcana`。
2. **独立记忆殿堂 + JSON 桥接**：开发稍轻，但用户需要在两个网页间来回导入导出，无法实现“管家统一管理藏品 + 抽测直连难度更新”。
3. **Obsidian 插件形态**：侧边栏狭窄且沙盒受限，难以承载卡牌收藏馆与 16:9 电影感展厅。

---

## 4. 系统架构与技术决策

### 4.1 目录结构（`d:\记忆殿堂`）
- `package.json`：统一脚本（`dev` / `build` / `start` / `test` / `import:arcana`）
- `start-palace.bat` & `launch-palace.ps1`：Windows 一键启动并自动打开浏览器脚本
- `src/shared/`：前后端共享 TypeScript 类型、知识类型元信息、文件名清洗、Obsidian Markdown 渲染与防剧透校验纯函数
- `src/server/`：Express 5 本地 API 服务（默认 `http://127.0.0.1:3188`）
  - `storage/`：原子 JSON 持久化（`spaces.json`、`library.json`、`butler-chat.json`、`sessions/*.json`、`settings.local.json`）
  - `services/arcanaImporter.ts`：从 `D:\Arcana` 一次性迁入 43 张卡 + 卡组 + 插画/字体/音效，以及导入旧版 ARCANA JSON 备份（带合并预览与字段级无损合并）
  - `services/mrMService.ts`：M先生人设引擎（首页零延迟确定性管家播报、按需 LLM 藏品深度解读并缓存至 `mrMNote`、支持结构化 `recommendedCardIds` 行动卡片的管家对话、5 类知识与混合分类第一性原理蓝图生成、对话式站点修订、怀表抽测评分与难度调整建议、离线演示模式兜底）
  - `services/imageService.ts`：Gemini / OpenAI 兼容文生图调用 + 手动传图保存 + 离线程序化电影底图生成
  - `services/hudCompositor.ts`：基于 `@napi-rs/canvas` 的 16:9 双行科幻玻璃 HUD 合成器
  - `services/obsidianExporter.ts`：直写 Obsidian Vault（路径穿越校验、同会话更新/跨会话防重名、`<!-- MR-M:BEGIN -->` 围栏更新空间总览页）与 ZIP 打包导出
  - `routes/`：REST API（`/api/butler`, `/api/cards`, `/api/decks`, `/api/spaces`, `/api/sessions`, `/api/archive`, `/api/settings`）
- `src/client/`：React 19 + Vite + Tailwind CSS 前端应用
  - 继承 `D:\Arcana` 视觉与音效基因：Cormorant Garamond 衬线标题、材质边框、4 级稀有度配色、纸牌音效 (`cardSounds.ts`)，叠加 M先生深灰粗花呢 (`#101216`) + 黄铜金 (`#C8A46B`) + 科幻冰青 HUD (`#67E8F9`) 展厅美学
  - 以 M先生为主线的流畅导航：**藏馆与管家台 (Vault)** → **共创与展厅流水线 (Palace Workshop: 蓝图 → 导览 → 怀表抽测 → 归档)**，侧翼为 **现实空间地图 (Spaces)** 与 **馆务设置 (Settings)**
- `data/`（运行时用户数据目录，除预置种子外 `.gitignore` 保护 `settings.local.json`）
- `tests/`：Vitest 单元与 API 集成测试

### 4.2 核心数据模型（精确契约）
- `KnowledgeCategory = 'vocab' | 'material' | 'math' | 'paper' | 'mistake'`
- `Rarity = 'common' | 'rare' | 'epic' | 'legendary'`（对应个人记忆难度：易记 / 进阶 / 较难 / 挑战）
- `PalaceAnchor`：`{ spaceId, spaceName, locusId, locusName, sessionId, hudImagePath?, anchoredAt }`
- `CollectibleCard`（向后兼容 `D:\Arcana` 的 `KnowledgeCard`）：
  - `id`, `title`, `category: KnowledgeCategory`, `rarity: Rarity`, `tags: string[]`
  - `phonetic?`, `partOfSpeech?`, `meaning`, `definition?`, `example?`, `exampleTranslation?`, `memoryTip?`
  - 扩展第一性原理与管家/宫殿关联字段：`firstPrincipleFormula?`, `cognateOrExtension?`, `sourceMeta?`（文献作者/年份或错题来源）, `mrMNote?`（按需 LLM 生成并缓存的 M先生深度鉴赏）, `illustrationPath?`（永久保留 ARCANA 竖版原创插画，不被 16:9 HUD 覆盖）, `palaceAnchor?: PalaceAnchor`（当前主锚点）, `anchorHistory?: PalaceAnchor[]`（历史入殿记录）
  - `favorite: boolean`, `createdAt`, `updatedAt`, `userEditedAt?`（区分用户手工修改与初始种子）, `source: 'arcana-seed' | 'arcana-import' | 'manual' | 'studio'`
- `Deck`：`{ id, name, description, cardIds: string[], createdAt }`
- `Locus`：`{ id, order, name, description, referenceImagePath? }`
- `Space`：`{ id, name, category, description, loci: Locus[], createdAt, updatedAt }`
- `Station`：
  - `id`, `order` (1-based), `cardId?`（关联藏品卡 ID，展厅保存/生成后反向同步 `firstPrincipleFormula`、`cognateOrExtension`、`palaceAnchor` 至 `library.json`）, `locusId`, `locusName`, `knowledgeType: KnowledgeCategory`
  - `keyword`, `phoneticOrTag?`, `coreMeaning`, `firstPrincipleFormula`, `cognateOrExtension?`
  - `scenePrompt`, `visualSummary`（不含关键词的中文画面细节）
  - `hudLine1` (`编号. 地点桩 | 关键词`), `hudLine2` (`词根/底层公式 → 原始意象 · 核心含义`)
  - `commentary`（M先生 3～4 行解说）
  - `rawImagePath?`, `hudImagePath?`
- `PalaceSession`：
  - `id`, `title`, `spaceId`, `spaceName`, `categories: KnowledgeCategory[]`（支持单类与混合分类会话，按所含站点自动汇总）, `status: 'blueprint' | 'gallery' | 'quizzed' | 'archived'`
  - `openingNarration`, `stations: Station[]`, `messages: { role: 'user' | 'mr_m', content: string, createdAt: string }[]`
  - `quiz?: { questions: QuizQuestion[], completedAt?: string }`（每题含 `stationId`, `locusName`, `visualClue`, `userAnswer?`, `verdict?: 'correct' | 'partial' | 'missed'`, `mrMFeedback?`, `suggestedRarity?: Rarity`, `rarityApplied?: boolean`）
  - `archivedRecord?: { vaultNotePath?: string, imagePaths: string[], archivedAt: string }`
  - `createdAt`, `updatedAt`
- `ButlerChatMessage`（持久化至 `data/butler-chat.json`）：
  - `{ id, role: 'user' | 'mr_m', content, recommendedCardIds?: string[], createdAt }`

### 4.3 关键工程决策与约束（以自动化测试锁定）
1. **ARCANA 资产无损迁移与备份合并**：
   - 迁入脚本幂等运行，正确加载 `D:\Arcana` 全部 43 张卡（20 英语 + 23 材料学）及其插画/字体/音效，绝不修改 `D:\Arcana` 任何文件。
   - 导入旧版 ARCANA JSON 备份时：匹配到尚未在 v2.0 修改过的 `arcana-seed` 卡时，恢复备份中的个人字段（`rarity`、`favorite`、`memoryTip`、`tags` 等）并保留 v2.0 独有字段（`palaceAnchor`、`firstPrincipleFormula` 等）；匹配到已在 v2.0 修改过的卡按 `updatedAt` 保留较新版本；同名/同 ID 卡组按 `cardIds` 取并集；导入前提供变更预览确认。
2. **混合分类与卡牌↔地点桩反向同步**：
   - 单次会话支持混合分类（例如 2 张材料学 + 2 张英语单词同入实验室），M先生蓝图生成按每站 `knowledgeType` 套用对应第一性原理模板。
   - 地点桩允许跨会话复用（空间地图按时间倒序列出该桩承载的所有藏品；选桩时若该桩已有历史藏品给出温和提示）。
   - ARCANA 竖版原创插画（`illustrationPath`）永久保留不被 16:9 HUD 覆盖；卡牌详情同时展示原卡面与殿堂 16:9 HUD 场景。展厅生成或编辑保存时，自动把 `firstPrincipleFormula`、`cognateOrExtension` 与新 `palaceAnchor` 同步回 `library.json` 对应卡牌（旧锚点记入 `anchorHistory`）。
3. **M先生管家零延迟与按需深度解读**：
   - 首页动态播报与藏品基础介绍由后端确定性组合生成（毫秒级响应、零 Token 消耗、离线可用）；点按「请 M先生深度解读」时调用 LLM 并缓存至卡牌 `mrMNote`。
   - 藏馆管家对话持久化至 `data/butler-chat.json`，推荐卡牌时返回结构化 `recommendedCardIds`，支持前端一键装入出征托盘。
4. **HUD 双行合成准确性**：
   - `@napi-rs/canvas` 严格输出 `1280×720` JPEG，左上角半透明科幻铭牌只绘制 2 行文字，自动适配超长中英混排字符串不越界，单元测试校验输出尺寸、有效 JPEG 头及 HUD 区域非空渲染像素。
5. **Obsidian 导出规范、安全写入与防冲突**：
   - 文件名清洗剔除 Windows 非法字符（`\/:*?"<>|`）；同一会话重归档覆盖自身既有笔记与图片，不同会话遇重名笔记或图片时自动追加唯一后缀（如 `-2` 或 `_YYYYMMDD`），保证 Markdown 中 `![[...]]` 与实际落盘 `.jpg` 100% 一致。
   - `<空间名>_殿堂总览.md` 仅通过 `<!-- MR-M:BEGIN -->` / `<!-- MR-M:END -->` 围栏区块增量更新，绝对保留用户在围栏外手写的任何笔记。
   - 拒绝含 `..` 的路径穿越，禁止写入 `18_memory` 等非指定目录；默认 Vault 路径 `D:\obsidian\Literature` 下只写入用户配置子目录（默认 `12_learning/记忆殿堂` 与 `90_assets/记忆殿堂`）。
   - YAML `tags` 输出 `[记忆殿堂, <空间名>, ...所有涉及分类]`，并默认附带可在设置页开关/自定义的 Spaced Repetition 标签（默认 `flashcards/记忆殿堂`），方便装上 SR 插件即刷 `Q :: A` 闪卡。
6. **抽测零剧透 & 难度联动**：
   - 抽测题面绝不包含 `keyword`、`hudImagePath` 或 `commentary`，若 `visualSummary` 意外出现关键词（忽略大小写）自动掩码为 `***`；抽测完成后点击采纳难度建议会真实更新 `library.json` 中对应藏品卡的 `rarity`。
7. **优雅降级与数据安全**：
   - API Key 仅保存在 `.gitignore` 忽略的 `data/settings.local.json`，接口响应绝不回传明文 Key；无 API Key 或网络异常时提供清晰中文提示与手动/离线兜底流程，不崩溃、不丢数据。

---

## 5. 留给 Codex 实现阶段自主决定的细节
- Express 路由中间件与上传文件大小限制（建议单图 ≤10MB）的具体实现。
- 前端组件粒度拆分、CSS 细节动画（遵循 `prefers-reduced-motion`）与无 Key 时程序化电影感占位底图的绘制样式。
- Gemini API 与 OpenAI 兼容 API 的具体 REST 请求封装（优先使用 Node 24 原生 `fetch` + `FormData`，保持依赖精简）。
- 一键启动脚本的端口占用检测逻辑（若 `3188` 已占用提示或自动复用）。
