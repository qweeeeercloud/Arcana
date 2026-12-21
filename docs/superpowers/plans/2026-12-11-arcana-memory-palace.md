# ARCANA × 记忆殿堂 · M先生 (v2.0) Implementation Plan

> Historical plan. See the current [README](../../../README.md) and [dialog protocol](../../../AGENTS.md).

> **For agentic workers:** Executed collaboratively by Antigravity (Architect & Reviewer) and local OpenAI Codex CLI (`gpt-6.2-sol`, `--effort high`) inside `d:\记忆殿堂`. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local unified full-stack web application in `d:\记忆殿堂` combining the existing `D:\Arcana` 43-card collectible knowledge vault with the **Mr. M (M先生) v2.0** Memory Palace system (Butler Salon, Space Atlas, First-Principles Blueprint Studio, programmatic 16:9 2-line sci-fi HUD compositing, strict Image-Above-Text Cinema Gallery, zero-spoiler Pocket-Watch Quiz with difficulty sync, and safe Obsidian Vault archiving).

**Architecture:** Single TypeScript workspace with shared domain types/pure helpers (`src/shared/`), an Express 5 local API server (`src/server/`, port `3188`) backed by atomic JSON file storage under `data/`, `@napi-rs/canvas` for deterministic 16:9 CJK HUD compositing, and a React 19 + Vite + Tailwind CSS frontend (`src/client/`) inheriting ARCANA's collectible card aesthetic, Cormorant Garamond typography, and authentic paper card SFX while introducing Mr. M's warm dark-tweed & brass museum salon.

**Tech Stack:** Node.js v24, TypeScript 5.7, Express 5, `@napi-rs/canvas`, `multer`, `fflate`, React 19, Vite 6, Tailwind CSS 4 (or 3), `lucide-react`, Vitest, Supertest.

**Spec:** `docs/superpowers/specs/2026-12-11-memory-palace-design.md`

---

## Global Constraints

- Workspace root is `d:\记忆殿堂`; **NEVER modify any file inside `D:\Arcana`** (read-only import source) and **NEVER write to `D:\obsidian\Literature\18_memory`**.
- Zero cheap phonetic puns (谐音梗) anywhere in prompts, seed examples, commentary, or quiz feedback; strictly first-principles (etymology/physical mechanism/causal structure).
- Gallery layout MUST strictly enforce **Image-Above-Text (一图一文 · 图上文下)** with `---` dividers; NEVER stack all images at the top and all text at the bottom.
- HUD compositor MUST output `1280×720` (16:9) JPEG with a semi-transparent top-left sci-fi glass plaque rendering **strictly 2 lines**: Line 1 `编号. 地点桩 | 关键词`, Line 2 `词根/底层公式 → 原始意象 · 核心含义`, using verified Windows CJK system fonts.
- Pocket-Watch Quiz MUST hide `keyword`, `hudImagePath`, and `commentary`, mask any accidental keyword leak in `visualClue` (case-insensitive `***`), and draw ≤3 stations in shuffled/reverse order.
- Obsidian Vault archiving MUST reject `..` path traversal, sanitize Windows illegal filename characters (`\/:*?"<>|`), guarantee 100% match between `![[...]]` wikilinks and exported `.jpg` filenames, handle cross-session name collisions without clobbering other sessions, and update `<空间名>_殿堂总览.md` ONLY inside `<!-- MR-M:BEGIN -->` ... `<!-- MR-M:END -->` fences.
- API keys stored ONLY in `.gitignore`-protected `data/settings.local.json`; API responses MUST return masked keys (never plaintext secret).
- Must work fully out-of-the-box in **Offline / Demo Mode** (without any API key) AND seamlessly switch to **Gemini API** or **OpenAI-compatible API** when configured in Settings.
- **Mr. M Persona Quality**: Mr. M is the user's warm, insightful, cinema-minded old friend, butler, and curator (深灰粗花呢西装、银质怀表、黄铜手杖). Both offline and LLM chat must feel alive, context-aware of the user's real cards/spaces/difficulty backlog, and able to return clickable `recommendedCardIds` actions to load cards straight into the Palace Tray.

## Review Focus

1. **Windows illegal characters & duplicate keywords in Obsidian export**: A station named `超净台/A:1` with keyword `TiO2/ZnO` or two sessions using `门口` + `Ephemeral` must sanitize cleanly without invalid paths or clobbering another session's `.jpg`.
2. **Long CJK + formula strings in HUD plaque**: A 60-char Chinese + Greek/math `hudLine2` must cleanly scale/ellipsis inside the top-left HUD box without overflowing or rendering tofu boxes.
3. **Quiz spoiler leakage**: A `visualSummary` accidentally containing `"ephemeral"` or `"Ephemeral"` must be masked (`***`) before reaching the quiz UI/API response.
4. **Legacy ARCANA JSON backup merge**: Importing an old v1 `arcana.library.v1` JSON must restore user-edited `rarity`/`favorite`/`memoryTip` on untouched `arcana-seed` cards while preserving v2.0 `palaceAnchor`/`firstPrincipleFormula` and never overwriting cards edited more recently in v2.0.
5. **Obsidian index fence preservation**: Re-archiving a session into a space whose `<空间名>_殿堂总览.md` contains user-authored Markdown outside `<!-- MR-M:BEGIN -->`/`<!-- MR-M:END -->` must preserve all user notes verbatim.

---

## File Structure Blueprint

```text
d:\记忆殿堂\
├── package.json
├── tsconfig.json
├── tsconfig.server.json
├── vite.config.ts
├── vitest.config.ts
├── index.html
├── .gitignore
├── start-palace.bat
├── launch-palace.ps1
├── public/
│   ├── fonts/cormorant-garamond-latin-500.woff2   (imported from D:\Arcana)
│   ├── sfx/card-contact-drop.wav                  (imported from D:\Arcana)
│   ├── sfx/card-shuffle.wav                       (imported from D:\Arcana)
│   └── art/                                       (words/* & materials/*-v2.webp imported from D:\Arcana)
├── src/
│   ├── shared/
│   │   ├── types.ts                # Core interfaces (CollectibleCard, Deck, Space, Locus, Station, PalaceSession, ButlerChatMessage, Settings)
│   │   ├── knowledgeMeta.ts        # 5 categories metadata, rarity labels, difficulty step helpers
│   │   ├── filename.ts             # Windows-safe filename sanitizer & collision disambiguator
│   │   ├── quizSanitizer.ts        # Spoiler-free quiz question builder & case-insensitive keyword masking
│   │   └── obsidianMarkdown.ts     # v2.0 Obsidian Markdown + YAML + Overview Table + Q :: A generator & fence patcher
│   ├── server/
│   │   ├── index.ts                # Express bootstrap, static hosting, error handling (port 3188)
│   │   ├── app.ts                  # Express app factory (injectable dataDir for tests)
│   │   ├── storage/
│   │   │   ├── atomicJson.ts       # Atomic temp-file + rename JSON read/write
│   │   │   └── store.ts            # LibraryStore, SpaceStore, SessionStore, ButlerChatStore, SettingsStore
│   │   ├── services/
│   │   │   ├── arcanaImporter.ts   # Idempotent import from D:\Arcana (43 cards + assets) & legacy JSON merge
│   │   │   ├── hudCompositor.ts    # @napi-rs/canvas 1280x720 2-line sci-fi HUD compositor + procedural demo backdrop
│   │   │   ├── aiClient.ts         # Native fetch client for Gemini API & OpenAI-compatible chat + image APIs
│   │   │   ├── mrMService.ts       # Mr. M Butler briefing, soulful chat (LLM + rich offline), card deep-dive, blueprint gen, revision, quiz grading
│   │   │   ├── imageService.ts     # Scene image generation, upload handling, raw -> HUD compositing pipeline
│   │   │   └── obsidianExporter.ts # Safe Obsidian Vault writer + ZIP bundle builder (fflate)
│   │   └── routes/
│   │       ├── butler.ts           # GET /api/butler/briefing, GET/POST/DELETE /api/butler/chat
│   │       ├── library.ts          # /api/cards, /api/cards/:id/deep-dive, /api/decks, /api/import/arcana-json
│   │       ├── spaces.ts           # /api/spaces CRUD, loci reorder, reference photo upload
│   │       ├── sessions.ts         # /api/sessions CRUD, blueprint gen, Mr. M revise, image gen/upload, HUD re-render, quiz start/submit/apply-rarity
│   │       ├── archive.ts          # /api/archive/:sessionId/preview, /vault, /zip
│   │       └── settings.ts         # /api/settings (masked), /api/settings/test-connection, /api/settings/validate-vault
│   └── client/
│       ├── main.tsx
│       ├── App.tsx
│       ├── styles/                 # Tweed/brass/sci-fi HUD dark museum theme + ARCANA collectible card borders & motion
│       ├── audio/cardSounds.ts     # Paper card SFX (migrated & adapted from D:\Arcana)
│       ├── api/client.ts           # Typed fetch wrapper for all backend routes
│       └── components/
│           ├── NavigationRail.tsx  # Clean Mr. M unified navigation (Vault & Butler / Workshop Pipeline / Spaces / Settings)
│           ├── ButlerSalon.tsx     # Persistent soulful chat drawer/panel with Mr. M, quick prompts, clickable recommendedCardIds -> Palace Tray
│           ├── VaultView.tsx       # Mr. M dynamic greeting banner + ARCANA collectible card grid, filters, decks, detail modal (ARCANA art + 16:9 HUD + Mr. M deep dive) + Palace Tray (3-5 cards)
│           ├── SpacesView.tsx      # Real-life Space Atlas (教室/实验室/寝室), ordered loci route editor, reference photo upload, anchored cards list
│           ├── WorkshopView.tsx    # Unified 4-stage pipeline: ① Blueprint Co-Creation w/ Mr. M → ② Strict Image-Above-Text Cinema Gallery → ③ Pocket-Watch Quiz (w/ difficulty sync) → ④ Obsidian Archive Preview & Export
│           └── SettingsView.tsx    # Gemini / OpenAI-compatible / Offline mode config, connection tester, Obsidian Vault path & SR tag config, Legacy ARCANA JSON import
└── tests/
    ├── shared.test.ts              # Filename sanitizer, quiz anti-spoiler masking, Obsidian Markdown + fence patching
    ├── arcanaImporter.test.ts      # Idempotent 43-card seed import + legacy v1 JSON merge precedence
    ├── hudCompositor.test.ts       # 1280x720 JPEG output, CJK + long formula non-empty HUD pixels
    ├── obsidianExporter.test.ts    # Path traversal rejection, 18_memory block, collision disambiguation, fence preservation, ZIP integrity
    └── api.integration.test.ts     # End-to-end Express Supertest flow: butler briefing/chat -> spaces -> session blueprint -> HUD image -> zero-spoiler quiz -> rarity sync -> archive
```

---

## Phase 1 Tasks (Codex Run 1: Foundation, Importer, Core Engines & Backend API)

### Task 1: Project Scaffolding, Shared Types & Pure Domain Utilities
**Files:** `package.json`, `tsconfig.json`, `tsconfig.server.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`, `src/shared/types.ts`, `src/shared/knowledgeMeta.ts`, `src/shared/filename.ts`, `src/shared/quizSanitizer.ts`, `src/shared/obsidianMarkdown.ts`, `tests/shared.test.ts`

**Interfaces:**
- Produces exact domain interfaces (`CollectibleCard`, `PalaceAnchor`, `Deck`, `Space`, `Locus`, `Station`, `PalaceSession`, `QuizQuestion`, `ButlerChatMessage`, `AppSettings`), `sanitizeFilename(raw: string): string`, `resolveUniqueFilename(base: string, existing: Set<string>, disambiguator?: string): string`, `buildSpoilerFreeClue(station: Station): string`, `renderObsidianSessionMarkdown(session: PalaceSession, imageFilenames: Map<string, string>, options: ObsidianRenderOptions): string`, `patchSpaceIndexMarkdown(existingContent: string | null, spaceName: string, entries: SpaceIndexEntry[]): string`.

- [ ] Initialize `package.json` with scripts (`dev`, `build`, `start`, `test`, `import:arcana`) and install dependencies.
- [ ] Implement `src/shared/*` pure modules.
- [ ] Write & run `tests/shared.test.ts` covering Windows illegal characters (`\/:*?"<>|`), collision disambiguation, case-insensitive spoiler masking (`Ephemeral` / `ephemeral` -> `***`), v2.0 Obsidian Markdown structure (YAML `tags`, overview table, `![[...]]`, `Q :: A`), and `<!-- MR-M:BEGIN -->` / `<!-- MR-M:END -->` fence preservation.

### Task 2: Atomic File Storage & Idempotent ARCANA 43-Card Asset Importer
**Files:** `src/server/storage/atomicJson.ts`, `src/server/storage/store.ts`, `src/server/services/arcanaImporter.ts`, `scripts/import-arcana.ts`, `tests/arcanaImporter.test.ts`

**Interfaces:**
- Consumes `src/shared/types.ts`.
- Produces `PalaceDataStore` (initialized with configurable `dataDir` for test isolation), `importFromArcanaSource(arcanaDir: string, publicDir: string, store: PalaceDataStore)`, `previewLegacyArcanaMerge(backupJson: unknown, current: LibraryState)`, `applyLegacyArcanaMerge(backupJson: unknown, current: LibraryState)`.

- [ ] Implement atomic JSON store (`spaces.json` with preset 「实验室」「寝室」「教室」 spaces + starter demo session, `library.json`, `butler-chat.json`, `sessions/*.json`, `settings.local.json`).
- [ ] Implement read-only `D:\Arcana` importer copying 43 cards (20 vocab + 23 material cards), decks, `words/*.webp`, `materials/*-v2.webp`, Cormorant Garamond font, and paper WAV SFX into `d:\记忆殿堂\public\`.
- [ ] Implement legacy v1 ARCANA JSON backup preview & lossless merge (restoring user edits onto untouched `arcana-seed` cards while preserving v2.0 `palaceAnchor`/`firstPrincipleFormula` and newer `userEditedAt` edits; deck `cardIds` union).
- [ ] Write & pass `tests/arcanaImporter.test.ts`.

### Task 3: Programmatic 16:9 Sci-Fi HUD Compositor (`@napi-rs/canvas`) & Image Service
**Files:** `src/server/services/hudCompositor.ts`, `src/server/services/imageService.ts`, `tests/hudCompositor.test.ts`

**Interfaces:**
- Produces `compositeHudImage(input: { rawImageBuffer?: Buffer; hudLine1: string; hudLine2: string; accentColor?: string; fontPath?: string }): Promise<Buffer>` (outputs `1280×720` JPEG), `generateDemoBackdrop(station: Station): Promise<Buffer>` (rich atmospheric dark sci-fi/museum backdrop when offline/no API key).

- [ ] Implement `@napi-rs/canvas` compositor with automatic Windows CJK font registration (`msyhbd.ttc` / `msyh.ttc` / `simhei.ttf` / `Deng.ttf`), top-left semi-transparent glass HUD plaque with cyan hairline border, strict 2-line rendering with auto font scaling & graceful truncation for long CJK/formula strings.
- [ ] Write & pass `tests/hudCompositor.test.ts` verifying `1280×720` JPEG dimensions, valid JPEG magic bytes, and rendered non-uniform text pixels inside the HUD bounding box for CJK + Greek/math strings.

### Task 4: Mr. M Persona Engine (`mrMService.ts`), AI Client & Obsidian Exporter
**Files:** `src/server/services/aiClient.ts`, `src/server/services/mrMService.ts`, `src/server/services/obsidianExporter.ts`, `tests/obsidianExporter.test.ts`

**Interfaces:**
- Produces `aiClient` (Gemini API + OpenAI-compatible REST via native Node 24 `fetch`), `mrMService` (`getButlerBriefing`, `chatWithMrM`, `generateCardDeepDive`, `generateBlueprint`, `reviseBlueprint`, `evaluateQuiz`), `obsidianExporter` (`previewSessionArchive`, `writeSessionToVault`, `buildSessionZipBuffer`).

- [ ] Craft soulful, warm, cinema-minded **Mr. M (老朋友/管家/总建筑师)** system prompts + rich context-aware offline fallback (dynamically reading vault stats, legendary/epic backlog, spaces, card lookups, returning clickable `recommendedCardIds` actions; strictly banning phonetic puns).
- [ ] Support mixed-category sessions (`categories: KnowledgeCategory[]`), 5 distinct first-principles templates (`vocab`, `material`, `math`, `paper`, `mistake`), blueprint revision chat, and quiz grading with rarity adjustment proposals.
- [ ] Implement safe Obsidian Vault exporter (default `D:\obsidian\Literature`, notes in `12_learning/记忆殿堂/<空间名>/`, images in `90_assets/记忆殿堂/`, `<!-- MR-M:BEGIN/END -->` index patching, path traversal + `18_memory` guardrails, same-session update vs cross-session disambiguation, ZIP export).
- [ ] Write & pass `tests/obsidianExporter.test.ts`.

### Task 5: Express 5 REST API Routes & Integration Tests
**Files:** `src/server/app.ts`, `src/server/index.ts`, `src/server/routes/{butler,library,spaces,sessions,archive,settings}.ts`, `tests/api.integration.test.ts`

- [ ] Wire all REST routes, static `/assets` serving, multipart uploads (`multer`, ≤10MB), masked settings responses, reverse-sync of `firstPrincipleFormula`/`cognateOrExtension`/`palaceAnchor` + `anchorHistory` into `library.json` when sessions save/render, and quiz rarity update endpoint.
- [ ] Write & pass `tests/api.integration.test.ts` exercising the complete lifecycle in an isolated temp `dataDir` and temp mock Obsidian Vault.

---

## Phase 2 Tasks (Codex Run 2: Unified React Frontend, Mr. M Butler Salon & Launchers)

### Task 6: Design System, Navigation Shell & Soulful Mr. M Butler Salon
**Files:** `index.html`, `src/client/main.tsx`, `src/client/styles/*`, `src/client/audio/cardSounds.ts`, `src/client/api/client.ts`, `src/client/components/NavigationRail.tsx`, `src/client/components/ButlerSalon.tsx`, `src/client/App.tsx`

- [ ] Build the dark tweed (`#101216`) × antique brass (`#C8A46B`) × sci-fi ice-cyan HUD (`#67E8F9`) visual theme with Cormorant Garamond display headings, ARCANA collectible card borders/rarity glows, `prefers-reduced-motion`, and paper card SFX toggle.
- [ ] Build **Mr. M Butler Salon** (docked/expandable persistent chat companion with Mr. M avatar badge, conversation history, quick prompts, and clickable `recommendedCardIds` cards that load directly into the Palace Tray).

### Task 7: ARCANA Vault View & Palace Atlas (Spaces) View
**Files:** `src/client/components/VaultView.tsx`, `src/client/components/SpacesView.tsx`

- [ ] Build Vault View: Mr. M dynamic greeting banner with one-click suggestions, search (`/` shortcut), 5-category tabs + 4-tier rarity filter + deck filter + anchored filter, 43+ collectible cards preserving original vertical ARCANA art, rich detail modal (ARCANA art + 16:9 palace HUD preview if anchored + on-demand "请 M先生深度解读" cached note + edit/delete/star/deck/rarity controls), create new card modal (for vocab/material/math/paper/mistake), and floating **Palace Tray (3–5 cards → "交由 M先生 编排入殿")**.
- [ ] Build Spaces View: Manage real-life spaces (教室/实验室/寝室 + custom), ordered non-crossing loci editor (add/edit/delete/reorder), reference photo uploader, and anchored collectibles history per locus.

### Task 8: Unified 4-Stage Palace Workshop (Blueprint → Gallery → Pocket-Watch Quiz → Obsidian Archive) & Settings
**Files:** `src/client/components/WorkshopView.tsx`, `src/client/components/SettingsView.tsx`, `start-palace.bat`, `launch-palace.ps1`, `README.md`

- [ ] Build unified step-bar Workshop pipeline:
  - **① 测绘蓝图**：Accept Palace Tray cards or fresh items (gentle >5 overload warning), pick space & loci (show existing occupancy badge), generate first-principles blueprint, chat with Mr. M to revise stations OR inline-edit fields, generate 16:9 scenes (API or manual drag-and-drop image upload / demo backdrop) with automatic 2-line HUD compositing.
  - **② 沉浸展厅**：Mr. M ≤2-sentence route opening (`① A → ② B → ③ C`), strict vertical **Image-Above-Text** cards separated by brass `---` dividers, inline 2-line HUD editor with instant re-composite, and scene replace/regenerate.
  - **③ 怀表抽测**：Animated brass pocket-watch toggle, shuffled/reverse ≤3 spoiler-free questions (`地点桩 + 画面细节`, optional peek at raw HUD-free image), user recall input, Mr. M evaluation + correction + 1-click **Apply Suggested Rarity** to ARCANA Vault.
  - **④ Obsidian 归档**：Live Markdown preview (YAML + table + `![[...]]` + `Q :: A`), 1-click **写入 Obsidian Vault** (showing exact written paths), **下载 ZIP**, and **复制 Markdown**.
- [ ] Build Settings View: Gemini API / OpenAI-compatible API / Offline mode config, connection test, Obsidian Vault path validator (`D:\obsidian\Literature` default, subdirs & SR tag configurable), and Legacy ARCANA JSON import with merge preview dialog.
- [ ] Create `start-palace.bat`, `launch-palace.ps1`, and concise `README.md`.
- [ ] Run full `npm test`, `npm run build`, and headless smoke verification against the live local server.
