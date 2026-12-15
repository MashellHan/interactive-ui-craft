# Patterns & Design Tokens Reference

Production-ready, zero-dependency CSS, SVG, and vanilla JS recipes distilled from `templates/interactive-ui-studio.html`.

---

## 1. Commercial Dark Mode Tokens (4-Fix Baseline)

```css
:root {
  /* 01 Canvas vs Card separation (never pure #000000) */
  --bg-canvas: #0b0f19;
  --surface-1: #121827; /* L1 Card */
  --surface-2: #182034; /* L2 Elevated Panel */
  --surface-3: #202a42; /* L3 Floating Overlay / Modal */

  /* 02 3-tier typography hierarchy (never harsh #FFFFFF everywhere) */
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;

  /* 03 Desaturated accent + dark ink */
  --accent: #a8b5e8;
  --accent-ink: #0c1222;
  --accent-soft: rgba(168, 181, 232, 0.16);

  /* 04 Elevation hairline sheen instead of heavy black shadow */
  --border-subtle: rgba(148, 173, 224, 0.14);
  --specular-top: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}
```

---

## 2. Smooth Accordion (`grid-template-rows`, Zero `max-height` Hacks)

```css
.accordion-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.accordion.open .accordion-panel {
  grid-template-rows: 1fr;
}
.accordion-inner {
  overflow: hidden;
}
```

---

## 3. Shared Element FLIP Transition (Zero Libraries)

```js
function flipExpand(sourceEl, targetEl, onOpen) {
  const src = sourceEl.getBoundingClientRect();
  onOpen(); // reveal targetEl
  const dst = targetEl.getBoundingClientRect();
  const dx = src.left - dst.left;
  const dy = src.top - dst.top;
  const sx = src.width / Math.max(1, dst.width);
  const sy = src.height / Math.max(1, dst.height);

  targetEl.style.transition = "none";
  targetEl.style.transformOrigin = "top left";
  targetEl.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
  requestAnimationFrame(() => {
    targetEl.style.transition = "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)";
    targetEl.style.transform = "none";
  });
}
```

---

## 4. 4-Step Liquid Glass CSS + Inline SVG Optical Filters

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <!-- Step 02: Edge optical refraction -->
    <filter id="liquid-refract-filter" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.015 0.03" numOctaves="2" seed="7" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- Step 04: Gooey droplet stretch & merge -->
    <filter id="gooey-merge-filter">
      <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur"/>
      <feColorMatrix in="blur" mode="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo"/>
      <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
    </filter>
  </defs>
</svg>
```

```css
.liquid-glass-card {
  /* 01 Transmission */
  background: rgba(255, 255, 255, 0.13);
  backdrop-filter: blur(14px) saturate(165%);
  -webkit-backdrop-filter: blur(14px) saturate(165%);
  /* 02 Refraction */
  border: 1.5px solid rgba(255, 255, 255, 0.36);
  filter: url(#liquid-refract-filter);
  /* 03 Lighting thickness */
  box-shadow:
    inset 0 2px 2px rgba(255, 255, 255, 0.55),
    inset 0 -2px 6px rgba(56, 189, 248, 0.28),
    0 20px 44px rgba(2, 6, 23, 0.45);
  /* 04 Response */
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
```

---

## 5. High-Impact Anti-Pattern Guardrails

- **Un-mirrored 3D Card Flip**: Always set `backface-visibility: hidden` on both faces and `transform: rotateY(180deg)` on `.flip-back` so rotated back text reads left-to-right normally.
- **Zero-CLS Equal-Height Skeleton**: Lock skeleton container height (`height: 74px`) to match the real rendered card so downstream buttons never jump during data hydration.
- **Desktop-Only Magnetic Hover**: Gate magnetic pointer-follow with `if (e.pointerType !== "mouse") return;` so touch screens retain crisp tap behavior without sticky hover offsets.
- **5-Layer Z-Index Contract**: `Sticky Header (60)` < `Popover / Tooltip (40–45)` < `Toast / Global Message (120)` < `Destructive Modal Backdrop (140)`.
