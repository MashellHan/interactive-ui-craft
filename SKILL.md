---
name: interactive-ui-craft
description: "Use when designing or building commercial-grade interactive frontend UIs, dashboards, SaaS workspaces, mobile web apps, or Mini Apps with polished navigation (6 sidebar interactions, 5 bottom nav bars, 5 page transitions), commercial forms & 5-layer feedback hierarchy (Toast/Tooltip/Message/Popover/Modal), 6 button micro-interactions, 12 App micro-UX details, commercial Dark Mode (4 core fixes), and 4-step Liquid Glass optical materials — all zero-dependency."
---

# Interactive UI Craft — Agent Skill

Turn generic AI-generated interfaces into commercial-grade, responsive, zero-dependency interactive web apps and Mini Apps.

Reference interactive template: `templates/interactive-ui-studio.html` (rebuild via `python3 scripts/build_template.py`).  
Copy-paste CSS/SVG/JS recipes: `references/patterns-and-tokens.md`.

---

## Core Visual & Interaction Principles

1. **Zero External Dependencies by Default**
   - Build motion, transitions, icons, and optical filters with pure CSS3, inline SVG, and vanilla JavaScript so UIs run offline and inside sandboxed Mini Apps without CDN failures.
2. **Balanced Density (Zero Awkward Empty Gaps)**
   - Use a structured 12-column Bento / workspace grid (`max-width: 1520px`, collapsing cleanly to 1 column on narrow viewports with zero horizontal overflow). Fill card viewports purposefully; never leave hollow dead whitespace between headings and footer actions.
3. **Physics-Driven Motion Curves**
   - Standard spring glide: `cubic-bezier(0.22, 1, 0.36, 1)` (`260ms–440ms`)
   - Tactile overshoot rebound: `cubic-bezier(0.34, 1.56, 0.64, 1)` (`260ms–380ms`)
   - Always apply `font-variant-numeric: tabular-nums` to animated counters, width readouts, and quotation totals.

---

## Complete 53-Pattern Bilingual UI/UX Dictionary

### Pillar I — Navigation & Page Transitions (16 Patterns)

#### 1. 6 Sidebar Interactions (`#sec-sidebar`)
1. **滑动式选中指示器 · `SLIDING ACTIVE INDICATOR`** — Never let the active highlight vanish and blink elsewhere; glide a single indicator pill smoothly via `transform: translateY(...)`.
2. **平滑折叠侧边栏 · `COLLAPSIBLE SIDEBAR`** — Collapse cleanly into an icon rail (`72px`) while the main workspace expands in sync.
3. **手风琴式子菜单 · `ACCORDION NAVIGATION`** — Rotate the chevron (`90deg`) and animate height via `grid-template-rows: 0fr → 1fr` so items below yield smoothly.
4. **悬浮式二级导航 · `FLYOUT MENU`** — When collapsed, hovering or clicking a parent icon opens an anchored floating submenu so users never need to re-expand the sidebar.
5. **可调整宽度的侧边栏 · `RESIZABLE SIDEBAR`** — Pointer-drag resize handle with clamped bounds (`210px–420px`), live `px` badge, and graceful text truncation.
6. **菜单拖拽排序 · `DRAG AND DROP REORDERING`** — Model an explicit 3-stage state machine: **拾起 (Pick) — 让位 (Yield) — 落位 (Drop)** with 6-dot grip handles, subtle lift glow, and smooth neighbor displacement.

#### 2. 5 Bottom Navigation Bars (`#sec-bottom-nav`)
1. **滑动选中 · `SLIDING INDICATOR`** — Smooth gliding active capsule inside a dark/tinted bar.
2. **弹性伸缩导航 · `ELASTIC TABS`** — Active tab expands horizontally to show icon + label while inactive tabs compress to icon-only.
3. **悬浮式底部导航 · `FLOATING GLASS`** — Detached rounded dock floating above content with `backdrop-filter: blur(18px) saturate(180%)`.
4. **展开式快捷操作 · `QUICK ACTIONS`** — Prominent center `+` FAB rotating to `×` and fanning upward quick actions.
5. **场景感知阅读导航 · `CONTEXT-AWARE`** — Automatically hides/compacts on downward scroll to maximize reading space and returns immediately on upward scroll.

#### 3. 5 Page Transitions (`#sec-transitions`)
1. **共享元素转场 · `SHARED ELEMENT TRANSITION`** — FLIP animation carrying the card cover/title seamlessly into the detail hero and back.
2. **容器变形转场 · `CONTAINER TRANSFORM`** — Card bounds, border-radius, cover, date, and title morph together into the destination container.
3. **空间层级转场 · `SPATIAL TRANSITION`** — Incoming page slides in while the previous layer scales down (`0.93`) and dims for clear depth hierarchy.
4. **手势驱动转场 · `GESTURE-DRIVEN TRANSITION`** — Direct pointer-drag progress tracking with velocity/threshold snapping and rubber-band edge resistance.
5. **遮罩揭幕转场 · `MASK REVEAL TRANSITION`** — Circular `clip-path: circle(0% → 150% at X Y)` expanding from the exact click coordinates.

---

### Pillar II — Commercial Forms, Feedback, Buttons & Micro-UX (29 Patterns)

#### 4. 6 Commercial Form Patterns (`#sec-forms`)
1. **条件表单展开 · `Conditional Fields`** — Card radios (e.g., Personal vs Team) smoothly reveal dependent sub-fields only when relevant.
2. **实时校验反馈 · `Inline Validation`** — 4-segment strength bar + live rule pills (`✓ 8+ chars`, `✓ letters`, `✓ digits`, `✓ symbol`) + confirm-match check. Never wait until submit to flash red errors.
3. **智能搜索选择器 · `Searchable Select`** — Collaborator combobox combining avatars, role subtitles, live filtering, and removable chips.
4. **动态增减字段 · `Dynamic Fields`** — Line-item table (name, price, qty, subtotal, add/delete) paired with a high-contrast rolling total footer bar (`tabular-nums`).
5. **多步骤表单 · `Multi-step Form`** — Persistent visual step rail + top progress bar with synchronized step transitions.
6. **提交状态变形 · `Submit Button Morph`** — In-place morph (`Submit → Spinner → ✓ Published`) followed by a smoothly revealed confirmation receipt card.

#### 5. 5-Layer Feedback Hierarchy (`#sec-feedback` — Stop Calling Everything a Popup!)

| Layer | Blocking | Correct Use Case | Hard Rule |
| --- | --- | --- | --- |
| **Toast（轻提示）** | None | Local completion (`✓ 已保存`, copied) | Corner placement, ~2s auto-dismiss + progress bar |
| **Tooltip（气泡提示）** | None | Icon/shortcut explanation on hover/focus | **Plain text only** — never put buttons or inputs inside |
| **Message（全局消息）** | Low | Top-center system/network feedback (`! 网络连接失败`) | Distinct from local Toast; reflects app-wide state |
| **Popover（气泡卡片）** | Local | Anchored interactive mini-panel (e.g., Share link + Copy) | Tightly anchored to trigger; click-outside dismiss |
| **Modal（模态弹窗）** | High | Irreversible/destructive confirmation (delete contract) | Backdrop blur, focus trap, `Esc` dismiss; never overuse |

#### 6. 6 Button Interactions (`#sec-buttons`)
1. **形变提交 · `Morph Button`** — Idle → Spinner → `✓ Success` with duplicate-click lock.
2. **粒子点赞 · `Like Burst`** — Heart pop + radial colored particles + live rolling count.
3. **果冻开关 · `Jelly Toggle`** — Knob stretches on press, rebounds elastically, and drives visible scene state (e.g., room light glow).
4. **长按确认 · `Hold to Confirm`** — 900ms press-and-hold fill/progress for destructive delete; releasing early cancels cleanly.
5. **磁吸按钮 · `Magnetic Button`** — Subtle cursor attraction restricted strictly to `pointerType === "mouse"` (`@media (pointer: fine)`); **mobile keeps standard tap with zero hover hacks**.
6. **展开式按钮 · `Speed Dial`** — Corner FAB rotating `+ → ×` to fan out staggered quick-action buttons.

#### 7. 12 App Micro-Interaction Details (`#sec-micro-ux` · 4 × 3)
- **按钮质感 (Tactile)**: `01` 按压回弹 (damped spring scale) · `02` 弹性开关 (dot stretches into ellipse before settling) · `03` 绘制勾选 (SVG `stroke-dashoffset` draw).
- **跟手反馈 (Responsive)**: `04` 跟手波纹 (ripple originating at real pointer coordinates) · `05` 点赞微动效 (restrained spring pop, never cartoonish) · `06` 液态滑块 (elastic floating value bubble).
- **流畅体验 (Fluidity)**: `07` 缓动数字滚动 (eased `tabular-nums` interpolation) · `08` 等高骨架屏 (**strict Zero-CLS**: skeleton height must equal loaded card height so buttons below never shift) · `09` 3D 卡片翻面 (`backface-visibility: hidden` + back face `rotateY(180deg)` so back text is **never mirrored**).
- **引导感知 (Affordance)**: `10` 汉堡菜单变形 (3 bars smoothly morph into `×`) · `11` 堆叠卡片滑动 (peek edge of next card always visible) · `12` 分段式底部抽屉 (multi-snap-point Collapsed / Half / Full sheet).

---

### Pillar III — Commercial Dark Mode & Liquid Glass Craft (8 Patterns)

#### 8. Dark Mode — 4 Exact Fixes (`#sec-dark-mode`)
1. **背景（Canvas vs Card Separation）** — Never use pure `#000000` for both canvas and cards. Separate deep canvas (`#0B0F19`) from card surface (`#121827` / `#141C2E`).
2. **文字（3-Tier Contrast Hierarchy）** — Never blast `#FFFFFF` everywhere. Use Primary `#F1F5F9`, Secondary `#94A3B8`, Muted `#64748B`.
3. **颜色（Desaturated Restraint Accents）** — Replace harsh neon `#0066FF` with refined desaturated accents (e.g., soft lavender `#A8B5E8` paired with dark ink `#0C1222`).
4. **层级（Surface Elevation Ladder）** — Differentiate layers via lightness steps (`L0 #0B0F19` → `L1 #121827` → `L2 #192238` → `L3 #232F4D`) plus a `1px` top specular hairline (`inset 0 1px 0 rgba(255,255,255,0.08)`), never heavy black shadows.

#### 9. Liquid Glass — 4 Cumulative Optical Steps (`#sec-liquid-glass`)
1. **`01 通透 (TRANSMISSION)`** — Place over a layered, colorful background; lower card opacity (`rgba(255,255,255,0.13)`) with balanced blur (`blur(14px) saturate(165%)`) so color bleeds through without turning into muddy frosted gray while keeping text crisp.
2. **`02 折射 (REFRACTION)`** — Add subtle edge refraction (`<feDisplacementMap>` + bright `1.5px` rim) so background stripes visibly bend across glass edges.
3. **`03 光影 (LIGHTING)`** — Sculpt physical thickness via layered top-left specular bevel (`inset 0 2px 2px rgba(255,255,255,0.55)`) and soft bottom refraction glow.
4. **`04 动态反馈 (RESPONSE)`** — Add pointer-reactive tilt/press stretch and SVG gooey droplet stretch-and-merge when neighboring glass controls approach each other.

---

## Agent Usage Workflow

1. Inspect `templates/interactive-ui-studio.html` (or modular `src/` + `scripts/build_template.py`) to pick the exact pillars needed for the user's product.
2. Copy the verified CSS tokens and recipes from `references/patterns-and-tokens.md` rather than inventing ad-hoc dark colors or generic modal popups.
3. Before delivering any UI, verify:
   - Desktop (`1440px`) and mobile (`390px`) have **0 console errors** and **0 horizontal overflow**.
   - Every skeleton state matches its loaded height (**Zero CLS**), every 3D card back face reads forward (un-mirrored), and hover-only effects (like Magnetic Button) gracefully degrade on touch devices.
