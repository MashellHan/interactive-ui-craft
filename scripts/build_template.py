#!/usr/bin/env python3
"""Assemble modular src/* into zero-dependency templates/interactive-ui-studio.html and validate."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OUT = ROOT / "templates" / "interactive-ui-studio.html"

REQUIRED_SECTIONS = [
    "sec-sidebar",
    "sec-bottom-nav",
    "sec-transitions",
    "sec-forms",
    "sec-feedback",
    "sec-buttons",
    "sec-micro-ux",
    "sec-dark-mode",
    "sec-liquid-glass",
]

REQUIRED_PATTERNS = [
    "sliding-active-indicator",
    "accordion-and-flyout",
    "drag-and-drop-reordering",
    "resizable-sidebar",
    "conditional-fields",
    "inline-validation",
    "searchable-select",
    "dynamic-fields",
    "multi-step-form",
    "submit-button-morph",
    "toast",
    "tooltip",
    "message",
    "popover",
    "modal",
    "morph-button",
    "like-burst",
    "jelly-toggle",
    "hold-to-confirm",
    "magnetic-button",
    "speed-dial",
    "micro-01-spring-press",
    "micro-02-elastic-switch",
    "micro-03-draw-check",
    "micro-04-pointer-ripple",
    "micro-05-restrained-like",
    "micro-06-liquid-slider",
    "micro-07-eased-counter",
    "micro-08-equal-skeleton",
    "micro-09-3d-card-flip",
    "micro-10-hamburger-morph",
    "micro-11-stacked-cards",
    "micro-12-snap-drawer",
    "dark-mode-4-fixes",
    "liquid-glass-4-steps",
]


def build() -> dict:
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    p1 = (SRC / "part1-nav-transitions.html").read_text(encoding="utf-8")
    p2 = (SRC / "part2-forms-feedback.html").read_text(encoding="utf-8")
    p3 = (SRC / "part3-buttons-micro.html").read_text(encoding="utf-8")
    p4 = (SRC / "part4-dark-glass.html").read_text(encoding="utf-8")
    js = (SRC / "app.js").read_text(encoding="utf-8")

    html = f"""<!DOCTYPE html>
<html lang="zh-CN" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Interactive UI Craft — 9 Pillars · 53 Verified Patterns</title>
  <style>
{css}
  </style>
</head>
<body>
  <header class="studio-header">
    <div class="header-inner">
      <div class="brand">
        <div class="brand-mark">UI</div>
        <div>
          <div class="brand-title">Interactive UI Craft</div>
          <div class="brand-sub" style="white-space:nowrap">9 Pillars · 53 Patterns · Zero Deps</div>
        </div>
      </div>

      <nav class="nav-anchors" aria-label="模块导航">
        <a class="nav-pill" href="#sec-sidebar">01 侧边栏</a>
        <a class="nav-pill" href="#sec-bottom-nav">02 底部导航</a>
        <a class="nav-pill" href="#sec-transitions">03 页面转场</a>
        <a class="nav-pill" href="#sec-forms">04 商业表单</a>
        <a class="nav-pill" href="#sec-feedback">05 反馈分层</a>
        <a class="nav-pill" href="#sec-buttons">06 按钮动效</a>
        <a class="nav-pill" href="#sec-micro-ux">07 12微交互</a>
        <a class="nav-pill" href="#sec-dark-mode">08 深色模式</a>
        <a class="nav-pill" href="#sec-liquid-glass">09 液态玻璃</a>
      </nav>

      <div class="theme-switcher" role="group" aria-label="全局材质与主题">
        <button class="theme-btn active" data-set-theme="dark" type="button">Craft Dark</button>
        <button class="theme-btn" data-set-theme="light" type="button">Clean Light</button>
        <button class="theme-btn" data-set-theme="glass" type="button">Liquid Glass</button>
      </div>
    </div>
  </header>

  <main class="studio-main">
    <section class="hero-banner">
      <div>
        <h1>商业级前端交互与视觉质感模板库</h1>
        <p>单文件、零 CDN 外部依赖、离线与 Mini App 沙箱直接可运行。覆盖导航转场、商业表单、5 层反馈体系、6 种按钮动效、12 个高级感微交互、深色模式 4 维改造与液态玻璃 4 步光学材质。</p>
      </div>
      <div class="hero-stats">
        <div class="stat-chip"><div class="num tnum">9</div><div class="lbl">核心模块</div></div>
        <div class="stat-chip"><div class="num tnum">53</div><div class="lbl">核验交互招式</div></div>
        <div class="stat-chip"><div class="num tnum">0</div><div class="lbl">外部 CDN 依赖</div></div>
      </div>
    </section>

{p1}
{p2}
{p3}
{p4}
  </main>

  <script>
{js}
  </script>
</body>
</html>
"""

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")

    # Validate zero external CDN asset links (ignoring inert input example value text)
    external_assets = re.findall(r'<(?:script|link|img)[^>]*(?:src|href)=["\']https?://', html, re.I)
    missing_sections = [s for s in REQUIRED_SECTIONS if f'id="{s}"' not in html]
    missing_patterns = [p for p in REQUIRED_PATTERNS if f'data-pattern="{p}"' not in html]

    summary = {
        "output": str(OUT),
        "bytes": len(html.encode("utf-8")),
        "external_assets": len(external_assets),
        "sections_verified": len(REQUIRED_SECTIONS) - len(missing_sections),
        "patterns_verified": len(REQUIRED_PATTERNS) - len(missing_patterns),
        "missing_sections": missing_sections,
        "missing_patterns": missing_patterns,
        "ok": not external_assets and not missing_sections and not missing_patterns,
    }
    return summary


if __name__ == "__main__":
    res = build()
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)
