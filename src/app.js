(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ---------- Global Theme Switcher ----------
  const root = document.documentElement;
  $$(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.setTheme;
      root.setAttribute("data-theme", theme);
      $$(".theme-btn").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // ---------- Helpers: Toast & Global Message ----------
  function showToast(text) {
    const stack = $("#toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.innerHTML = `<span>${text}</span><div class="toast-bar"></div>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }

  let msgToggle = false;
  function showMessage(text, isWarn = true) {
    const stack = $("#global-message-stack");
    stack.innerHTML = "";
    const el = document.createElement("div");
    el.className = "global-message";
    el.style.borderColor = isWarn ? "rgba(251,191,36,0.5)" : "rgba(74,222,128,0.5)";
    el.innerHTML = `<span style="color:${isWarn ? "var(--warning)" : "var(--success)"}">${isWarn ? "!" : "✓"}</span><span>${text}</span>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // ---------- MODULE 01: 6 SIDEBAR INTERACTIONS ----------
  const sbRail = $("#sb-rail");
  const sbIndicator = $("#sb-indicator");
  const sbNavItems = $$("[data-sb-nav]");
  const sbHeading = $("#sb-active-heading");
  const sbNote = $("#sb-active-note");
  const sbWidthBadge = $("#sb-width-badge");
  const sbModeVal = $("#sb-mode-val");
  const sbAccGroup = $("#sb-acc-group");
  const sbAccVal = $("#sb-acc-val");

  const navMeta = {
    overview: "工作台概览 · Overview",
    analytics: "转化与指标 · Analytics",
    releases: "发布流水线 · Releases",
  };

  function moveSbIndicator(el) {
    if (!el || !sbIndicator) return;
    sbIndicator.style.transform = `translateY(${el.offsetTop}px)`;
  }
  moveSbIndicator(sbNavItems[0]);

  sbNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      sbNavItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
      moveSbIndicator(item);
      sbHeading.textContent = navMeta[item.dataset.sbNav] || item.textContent;
      sbNote.textContent = `当前状态：SLIDING ACTIVE INDICATOR 已平滑滑位 · 侧边栏宽度 ${sbWidthBadge.textContent}`;
    });
  });

  $("#sb-collapse-btn").addEventListener("click", () => {
    const collapsed = sbRail.classList.toggle("collapsed");
    sbModeVal.textContent = collapsed ? "图标折叠态" : "展开态";
    sbAccGroup.classList.remove("flyout-open");
    sbNote.textContent = collapsed
      ? "当前状态：已折叠为图标栏 · 悬停或点击「设计组件库」触发 FLYOUT MENU"
      : `当前状态：已展开 · 侧边栏宽度 ${sbWidthBadge.textContent}`;
  });

  $("#sb-acc-toggle").addEventListener("click", () => {
    if (sbRail.classList.contains("collapsed")) {
      sbAccGroup.classList.toggle("flyout-open");
      return;
    }
    const open = sbAccGroup.classList.toggle("open");
    sbAccVal.textContent = open ? "已展开" : "已收起";
  });

  $$("[data-sb-sub]").forEach((sub) => {
    sub.addEventListener("click", () => {
      $$("[data-sb-sub]").forEach((s) => s.classList.remove("active"));
      sub.classList.add("active");
      sbHeading.textContent = `设计组件库 / ${sub.textContent}`;
      sbAccGroup.classList.remove("flyout-open");
    });
  });

  // Resizable Sidebar
  const sbResizer = $("#sb-resizer");
  let isResizing = false;
  sbResizer.addEventListener("pointerdown", (e) => {
    if (sbRail.classList.contains("collapsed")) return;
    isResizing = true;
    sbRail.classList.add("resizing");
    sbResizer.setPointerCapture(e.pointerId);
  });
  sbResizer.addEventListener("pointermove", (e) => {
    if (!isResizing) return;
    const shellRect = $("#sb-shell").getBoundingClientRect();
    const nextW = Math.max(210, Math.min(420, Math.round(e.clientX - shellRect.left)));
    sbRail.style.width = `${nextW}px`;
    sbWidthBadge.textContent = `${nextW} px`;
    sbNote.textContent = `当前状态：RESIZABLE SIDEBAR 实时调宽 ${nextW} px`;
  });
  const endResize = () => {
    if (!isResizing) return;
    isResizing = false;
    sbRail.classList.remove("resizing");
  };
  sbResizer.addEventListener("pointerup", endResize);
  sbResizer.addEventListener("pointercancel", endResize);

  $("#sb-reset-width").addEventListener("click", () => {
    sbRail.classList.remove("collapsed");
    sbRail.style.width = "264px";
    sbWidthBadge.textContent = "264 px";
    sbModeVal.textContent = "展开态";
  });

  // Drag & Drop Reordering with explicit 拾起 — 让位 — 落位 phases
  const dragList = $("#sb-drag-list");
  let draggedEl = null;
  function setDndPhase(phase) {
    $$("#dnd-phase-bar .phase").forEach((p) => p.classList.toggle("on", p.dataset.phase === phase));
  }
  function updateTopFav() {
    const first = dragList.querySelector(".sb-drag-item .sb-text");
    if (first) $("#sb-top-fav").textContent = first.textContent;
  }
  dragList.addEventListener("dragstart", (e) => {
    draggedEl = e.target.closest(".sb-drag-item");
    if (!draggedEl) return;
    draggedEl.classList.add("dragging");
    setDndPhase("pick");
  });
  dragList.addEventListener("dragover", (e) => {
    e.preventDefault();
    const target = e.target.closest(".sb-drag-item");
    if (!target || target === draggedEl) return;
    setDndPhase("yield");
    $$(".sb-drag-item", dragList).forEach((el) => el.classList.remove("drag-over"));
    target.classList.add("drag-over");
    const rect = target.getBoundingClientRect();
    if (e.clientY < rect.top + rect.height / 2) dragList.insertBefore(draggedEl, target);
    else dragList.insertBefore(draggedEl, target.nextSibling);
  });
  dragList.addEventListener("dragend", () => {
    if (draggedEl) draggedEl.classList.remove("dragging");
    $$(".sb-drag-item", dragList).forEach((el) => el.classList.remove("drag-over"));
    setDndPhase("drop");
    updateTopFav();
    draggedEl = null;
  });
  $("#sb-demo-reorder").addEventListener("click", () => {
    const items = $$(".sb-drag-item", dragList);
    if (items.length < 2) return;
    const last = items[items.length - 1];
    last.classList.add("dragging");
    setDndPhase("pick");
    setTimeout(() => {
      setDndPhase("yield");
      dragList.insertBefore(last, items[0]);
      setTimeout(() => {
        last.classList.remove("dragging");
        setDndPhase("drop");
        updateTopFav();
      }, 240);
    }, 220);
  });

  // ---------- MODULE 02: 5 BOTTOM NAV MODES ----------
  const bnavBar = $("#bnav-bar");
  const bnavPill = $("#bnav-pill-bg");
  const bnavBtns = $$(".bnav-btn", bnavBar);
  const bnavFeed = $("#bnav-feed");
  const bnavStatus = $("#bnav-status");
  const bnavFabWrap = $("#bnav-fab-wrap");
  const bnavModeLabels = {
    sliding: "01 SLIDING INDICATOR · 选中高光胶囊平滑滑动",
    elastic: "02 ELASTIC TABS · 选中项弹性展开图标+文字",
    floating: "03 FLOATING GLASS · 悬浮毛玻璃透出画廊色彩",
    quick: "04 QUICK ACTIONS · 点击中央 + FAB 展开快捷项",
    context: "05 CONTEXT-AWARE · 下滑正文自动隐藏，上滑回归",
  };

  function syncBnavPill() {
    const active = bnavBar.querySelector(".bnav-btn.active");
    if (!active) return;
    bnavPill.style.width = `${active.offsetWidth}px`;
    bnavPill.style.transform = `translateX(${active.offsetLeft - 10}px)`;
  }
  requestAnimationFrame(syncBnavPill);

  $$("[data-bnav-mode]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const m = tab.dataset.bnavMode;
      $$("[data-bnav-mode]").forEach((t) => t.classList.toggle("active", t === tab));
      bnavBar.className = `bnav-bar mode-${m}`;
      bnavFabWrap.classList.remove("open");
      bnavStatus.textContent = `当前模式：${bnavModeLabels[m]}`;
      requestAnimationFrame(syncBnavPill);
    });
  });

  bnavBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      bnavBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      syncBnavPill();
    });
  });

  $("#bnav-fab").addEventListener("click", () => bnavFabWrap.classList.toggle("open"));
  $$(".bnav-quick-chip").forEach((c) => {
    c.addEventListener("click", () => {
      bnavFabWrap.classList.remove("open");
      showToast(`✓ 已触发快捷操作：${c.dataset.quick}`);
    });
  });

  let lastScroll = 0;
  bnavFeed.addEventListener("scroll", () => {
    if (!bnavBar.classList.contains("mode-context")) return;
    const cur = bnavFeed.scrollTop;
    bnavBar.classList.toggle("hidden-nav", cur > lastScroll && cur > 32);
    lastScroll = cur;
  });
  $("#bnav-sim-scroll").addEventListener("click", () => {
    $('[data-bnav-mode="context"]').click();
    const goDown = bnavFeed.scrollTop < 60;
    bnavFeed.scrollTo({ top: goDown ? 180 : 0, behavior: "smooth" });
    bnavBar.classList.toggle("hidden-nav", goDown);
  });

  // ---------- MODULE 03: 5 PAGE TRANSITIONS ----------
  const trips = {
    braies: { title: "布拉耶斯湖", sub: "南蒂罗尔 · 9月12日 · 1日轻徒步", cls: "cover-braies", body: "清晨 6:30 湖面如镜，封面图与标题在转场中自然延续，消除硬切带来的空间割裂。" },
    dolomites: { title: "多洛米蒂三日行", sub: "刀背山 · 9月12日–14日 · 3天2晚", cls: "cover-dolomites", body: "整张卡片容器尺寸、圆角与内容同步变形展开，封面、日期和标题顺滑挪位。" },
    alps: { title: "山与湖之间", sub: "高山草甸 · 18 张精选相册", cls: "cover-alps", body: "推入时底层页面轻度退让缩放（0.93），返回时相册退开恢复景深层次。" },
  };
  let transMode = "shared";
  const transModeNames = {
    shared: "SHARED ELEMENT",
    container: "CONTAINER TRANSFORM",
    spatial: "SPATIAL TRANSITION",
    gesture: "GESTURE-DRIVEN",
    mask: "MASK REVEAL",
  };
  const transListView = $("#trans-list-view");
  const transDetailView = $("#trans-detail-view");
  const transGestureView = $("#trans-gesture-view");
  const transDetailCover = $("#trans-detail-cover");

  $$("[data-trans-mode]").forEach((tab) => {
    tab.addEventListener("click", () => {
      transMode = tab.dataset.transMode;
      $$("[data-trans-mode]").forEach((t) => t.classList.toggle("active", t === tab));
      $("#trans-mode-badge").textContent = transModeNames[transMode];
      transDetailView.classList.remove("open", "mode-spatial", "mode-mask", "mode-container");
      transListView.classList.remove("spatial-back");
      const isGesture = transMode === "gesture";
      transGestureView.style.display = isGesture ? "block" : "none";
      transListView.style.display = isGesture ? "none" : "block";
    });
  });

  $$(".travel-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      const info = trips[card.dataset.trip];
      $("#trans-detail-title").textContent = info.title;
      $("#trans-detail-sub").textContent = info.sub;
      $("#trans-detail-body").textContent = info.body;
      $("#trans-detail-tag").textContent = transModeNames[transMode];
      transDetailCover.className = `travel-cover ${info.cls}`;

      transDetailView.classList.remove("mode-spatial", "mode-mask", "mode-container", "open");
      transListView.classList.remove("spatial-back");

      if (transMode === "spatial") {
        transDetailView.classList.add("mode-spatial");
        requestAnimationFrame(() => {
          transListView.classList.add("spatial-back");
          transDetailView.classList.add("open");
        });
      } else if (transMode === "mask") {
        const sr = $("#trans-stage").getBoundingClientRect();
        transDetailView.style.setProperty("--mx", `${Math.round(e.clientX - sr.left)}px`);
        transDetailView.style.setProperty("--my", `${Math.round(e.clientY - sr.top)}px`);
        transDetailView.classList.add("mode-mask");
        requestAnimationFrame(() => transDetailView.classList.add("open"));
      } else if (transMode === "container") {
        transDetailView.classList.add("mode-container");
        requestAnimationFrame(() => transDetailView.classList.add("open"));
      } else {
        // Shared Element FLIP
        const srcRect = card.querySelector(".travel-cover").getBoundingClientRect();
        transDetailView.classList.add("open");
        const dstRect = transDetailCover.getBoundingClientRect();
        const dx = srcRect.left - dstRect.left;
        const dy = srcRect.top - dstRect.top;
        const sx = srcRect.width / Math.max(1, dstRect.width);
        const sy = srcRect.height / Math.max(1, dstRect.height);
        transDetailCover.style.transition = "none";
        transDetailCover.style.transformOrigin = "top left";
        transDetailCover.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
        requestAnimationFrame(() => {
          transDetailCover.style.transition = "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)";
          transDetailCover.style.transform = "none";
        });
      }
    });
  });

  $("#trans-back-btn").addEventListener("click", () => {
    transDetailView.classList.remove("open");
    transListView.classList.remove("spatial-back");
  });

  // Gesture-driven swipe
  const gestureTrack = $("#gesture-track");
  let gIdx = 0, gDown = false, gStartX = 0, gDelta = 0;
  function setGSlide(idx) {
    gIdx = Math.max(0, Math.min(2, idx));
    gestureTrack.style.transform = `translateX(-${gIdx * 33.3333}%)`;
  }
  $$("[data-gstep]", gestureTrack).forEach((b) => b.addEventListener("click", () => setGSlide(Number(b.dataset.gstep))));
  gestureTrack.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    gDown = true; gStartX = e.clientX; gDelta = 0;
    gestureTrack.classList.add("dragging");
    gestureTrack.setPointerCapture(e.pointerId);
  });
  gestureTrack.addEventListener("pointermove", (e) => {
    if (!gDown) return;
    gDelta = e.clientX - gStartX;
    const base = -gIdx * $("#trans-stage").clientWidth;
    gestureTrack.style.transform = `translateX(${base + gDelta * 0.75}px)`;
  });
  const endGesture = () => {
    if (!gDown) return;
    gDown = false;
    gestureTrack.classList.remove("dragging");
    if (gDelta < -60 && gIdx < 2) gIdx++;
    else if (gDelta > 60 && gIdx > 0) gIdx--;
    setGSlide(gIdx);
  };
  gestureTrack.addEventListener("pointerup", endGesture);
  gestureTrack.addEventListener("pointercancel", endGesture);

  // ---------- MODULE 04: 6 COMMERCIAL FORM PATTERNS ----------
  // 01 Conditional
  $$("[data-proj]").forEach((card) => {
    card.addEventListener("click", () => {
      const isTeam = card.dataset.proj === "team";
      $$("[data-proj]").forEach((c) => c.classList.toggle("active", c === card));
      $("#cond-panel").classList.toggle("open", isTeam);
      $("#cond-badge").textContent = isTeam ? "团队模式" : "个人模式";
    });
  });

  // 02 Inline Validation
  function evalPw() {
    const v = $("#pw-input").value;
    const c = $("#pw-confirm").value;
    const rules = [
      ["#rule-len", v.length >= 8, "至少 8 位字符"],
      ["#rule-alpha", /[a-zA-Z]/.test(v), "包含英文字母"],
      ["#rule-num", /\d/.test(v), "包含数字"],
      ["#rule-sym", /[^a-zA-Z0-9]/.test(v), "包含特殊字符"],
    ];
    let score = 0;
    rules.forEach(([id, ok, txt]) => {
      if (ok) score++;
      const el = $(id);
      el.classList.toggle("pass", ok);
      el.textContent = `${ok ? "✓" : "○"} ${txt}`;
    });
    const cls = score <= 1 ? "s1" : score === 2 ? "s2" : score === 3 ? "s3" : "s4";
    $$("#pw-meter .pw-seg").forEach((s, i) => {
      s.className = `pw-seg ${i < score ? cls : ""}`;
    });
    const labels = ["待输入 0/4", "弱密码 1/4", "一般 2/4", "较强 3/4", "强密码 4/4"];
    const b = $("#pw-level-badge");
    b.textContent = labels[score];
    b.className = `badge ${score === 4 ? "badge-ok" : score >= 2 ? "badge-warn" : "badge-danger"}`;
    const match = v.length > 0 && v === c;
    const m = $("#pw-match-msg");
    m.textContent = match ? "✓ 两次输入密码一致" : "○ 两次密码暂不一致";
    m.style.color = match ? "var(--success)" : "var(--warning)";
  }
  $("#pw-input").addEventListener("input", evalPw);
  $("#pw-confirm").addEventListener("input", evalPw);

  // 03 Searchable Select
  const members = [
    { id: "m1", name: "林语微", role: "交互动效设计", color: "#6366f1" },
    { id: "m2", name: "周明远", role: "全栈前端架构", color: "#0ea5e9" },
    { id: "m3", name: "沈知夏", role: "设计系统视觉", color: "#ec4899" },
    { id: "m4", name: "陆景川", role: "数据可视化工程", color: "#10b981" },
  ];
  const selectedIds = new Set(["m1", "m2"]);
  function renderCombo() {
    const q = ($("#combo-search").value || "").trim().toLowerCase();
    const chips = $("#combo-chips");
    chips.innerHTML = "";
    members.filter((m) => selectedIds.has(m.id)).forEach((m) => {
      const chip = document.createElement("span");
      chip.className = "user-chip";
      chip.innerHTML = `<span class="avatar-dot" style="width:18px;height:18px;font-size:10px;background:${m.color}">${m.name[0]}</span>${m.name}<button type="button" data-rm="${m.id}" style="opacity:.7">×</button>`;
      chips.appendChild(chip);
    });
    $("#combo-count-badge").textContent = `已选 ${selectedIds.size} 人`;
    const list = $("#combo-list");
    list.innerHTML = "";
    members
      .filter((m) => !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q))
      .forEach((m) => {
        const picked = selectedIds.has(m.id);
        const row = document.createElement("button");
        row.type = "button";
        row.className = "combo-row";
        row.innerHTML = `<span style="display:flex;align-items:center;gap:8px"><span class="avatar-dot" style="background:${m.color}">${m.name[0]}</span><span><strong style="font-size:12px">${m.name}</strong><br><small style="color:var(--text-secondary)">${m.role}</small></span></span><span style="font-size:12px;color:${picked ? "var(--success)" : "var(--text-muted)"}">${picked ? "✓ 已选" : "+ 选择"}</span>`;
        row.addEventListener("click", () => {
          picked ? selectedIds.delete(m.id) : selectedIds.add(m.id);
          renderCombo();
        });
        list.appendChild(row);
      });
    $$("[data-rm]", chips).forEach((b) =>
      b.addEventListener("click", () => {
        selectedIds.delete(b.dataset.rm);
        renderCombo();
      })
    );
  }
  $("#combo-search").addEventListener("input", renderCombo);
  renderCombo();

  // 04 Dynamic Fields (Quotation Table)
  let quoteItems = [
    { name: "品牌 UI 设计系统", price: 4200, qty: 1 },
    { name: "商业交互动效打磨", price: 1650.5, qty: 2 },
    { name: "暗黑模式 Token 审计", price: 605.05, qty: 1 },
  ];
  function renderQuotes() {
    const wrap = $("#quote-rows");
    wrap.innerHTML = "";
    let total = 0;
    quoteItems.forEach((it, idx) => {
      const sub = it.price * it.qty;
      total += sub;
      const row = document.createElement("div");
      row.className = "quote-row";
      row.innerHTML = `<input class="input-box" style="padding:6px 8px" value="${it.name}" data-qfield="name" data-idx="${idx}" /><input class="input-box tnum" style="padding:6px 8px" type="number" step="0.01" value="${it.price}" data-qfield="price" data-idx="${idx}" /><input class="input-box tnum" style="padding:6px 8px" type="number" min="1" value="${it.qty}" data-qfield="qty" data-idx="${idx}" /><span class="tnum" style="font-size:12px;font-weight:700;text-align:right">¥${sub.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><button class="btn btn-sm" type="button" data-qdel="${idx}" style="padding:4px 7px">×</button>`;
      wrap.appendChild(row);
    });
    $("#quote-item-count").textContent = `共 ${quoteItems.length} 项服务`;
    $("#quote-total").textContent = `¥${total.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    $$("[data-qfield]", wrap).forEach((inp) => {
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.idx);
        const f = inp.dataset.qfield;
        quoteItems[i][f] = f === "name" ? inp.value : Math.max(0, Number(inp.value) || 0);
        renderQuotes();
      });
    });
    $$("[data-qdel]", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quoteItems.length <= 1) return;
        quoteItems.splice(Number(btn.dataset.qdel), 1);
        renderQuotes();
      });
    });
  }
  $("#quote-add-btn").addEventListener("click", () => {
    quoteItems.push({ name: `新增定制模块 #${quoteItems.length + 1}`, price: 980, qty: 1 });
    renderQuotes();
  });
  renderQuotes();

  // 05 Multi-step Form
  let wizStep = 1;
  const wizData = { name: "陈知行", shop: "Forma 旗舰体验馆", region: "上海 · 静安区" };
  function renderWiz() {
    $("#wiz-badge").textContent = `步骤 ${wizStep} / 3`;
    $("#wiz-progress").style.width = `${(wizStep / 3) * 100}%`;
    $$(".wizard-step-item", $("#wiz-rail")).forEach((el) => {
      const s = Number(el.dataset.wstep);
      el.classList.toggle("active", s === wizStep);
      el.classList.toggle("done", s < wizStep);
    });
    $("#wiz-prev").disabled = wizStep === 1;
    $("#wiz-next").textContent = wizStep === 3 ? "✓ 确认提交" : "下一步 →";
    const body = $("#wiz-body");
    if (wizStep === 1) {
      body.innerHTML = `<div style="font-size:13px;font-weight:700;margin-bottom:8px">填写主要负责人</div><label class="field-label">联系人姓名</label><input class="input-box" id="wiz-inp" value="${wizData.name}" />`;
      $("#wiz-inp").addEventListener("input", (e) => (wizData.name = e.target.value));
    } else if (wizStep === 2) {
      body.innerHTML = `<div style="font-size:13px;font-weight:700;margin-bottom:8px">完善店铺基础资料</div><label class="field-label">门店名称</label><input class="input-box" id="wiz-inp" value="${wizData.shop}" />`;
      $("#wiz-inp").addEventListener("input", (e) => (wizData.shop = e.target.value));
    } else {
      body.innerHTML = `<div style="font-size:13px;font-weight:700;margin-bottom:8px">核对入驻信息</div><div style="font-size:12px;color:var(--text-secondary);line-height:1.8">联系人：<strong>${wizData.name}</strong><br>门店名：<strong>${wizData.shop}</strong><br>区域：${wizData.region}</div>`;
    }
  }
  $("#wiz-prev").addEventListener("click", () => { if (wizStep > 1) { wizStep--; renderWiz(); } });
  $("#wiz-next").addEventListener("click", () => {
    if (wizStep < 3) { wizStep++; renderWiz(); }
    else { showToast("✓ 店铺资料已提交审核"); wizStep = 1; renderWiz(); }
  });

  // 06 Submit Button Morph
  const fmBtn = $("#form-morph-btn");
  const fmReceipt = $("#form-receipt-panel");
  let fmBusy = false;
  fmBtn.addEventListener("click", () => {
    if (fmBusy) return;
    fmBusy = true;
    fmBtn.className = "morph-submit-btn loading";
    fmBtn.innerHTML = `<span class="spinner"></span><span>正在构建并发布…</span>`;
    setTimeout(() => {
      fmBtn.className = "morph-submit-btn done";
      fmBtn.innerHTML = `<span>✓ 发布成功</span>`;
      fmReceipt.classList.add("open");
      fmBusy = false;
    }, 650);
  });
  $("#form-morph-reset").addEventListener("click", () => {
    fmBusy = false;
    fmBtn.className = "morph-submit-btn";
    fmBtn.textContent = "发布项目到生产环境";
    fmReceipt.classList.remove("open");
  });

  // ---------- MODULE 05: 5-LAYER FEEDBACK ----------
  $("#fb-toast-btn").addEventListener("click", () => showToast("✓ 已保存草稿（2 秒自动消失）"));
  $("#fb-message-btn").addEventListener("click", () => {
    msgToggle = !msgToggle;
    showMessage(msgToggle ? "网络连接失败，请重试（全局 Message）" : "工作区全量云端同步完成", msgToggle);
  });
  const popCard = $("#fb-popover-card");
  $("#fb-popover-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    popCard.classList.toggle("open");
  });
  $("#fb-popover-close").addEventListener("click", () => popCard.classList.remove("open"));
  $("#fb-copy-link").addEventListener("click", () => {
    popCard.classList.remove("open");
    showToast("✓ 共享链接已复制");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".popover-anchor")) popCard.classList.remove("open");
  });
  const modalBg = $("#fb-modal-backdrop");
  $("#fb-modal-btn").addEventListener("click", () => modalBg.classList.add("open"));
  $("#fb-modal-cancel").addEventListener("click", () => modalBg.classList.remove("open"));
  $("#fb-modal-confirm").addEventListener("click", () => {
    modalBg.classList.remove("open");
    showToast("✓ 已移入回收站（可撤销）");
  });
  modalBg.addEventListener("click", (e) => { if (e.target === modalBg) modalBg.classList.remove("open"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modalBg.classList.remove("open"); });

  // ---------- MODULE 06: 6 BUTTON INTERACTIONS ----------
  // 01 Morph Button
  const proBtn = $("#btn-pro-morph");
  let proState = "idle";
  proBtn.addEventListener("click", () => {
    if (proState === "loading") return;
    if (proState === "done") {
      proState = "idle";
      proBtn.className = "morph-submit-btn";
      proBtn.textContent = "开通 Pro 会员 · ¥19/月";
      $("#btn-pro-status").textContent = "已重置，可再次体验原地状态变形";
      return;
    }
    proState = "loading";
    proBtn.className = "morph-submit-btn loading";
    proBtn.innerHTML = `<span class="spinner"></span><span>正在开通权益…</span>`;
    setTimeout(() => {
      proState = "done";
      proBtn.className = "morph-submit-btn done";
      proBtn.textContent = "✓ 开通成功（点击重置）";
      $("#btn-pro-status").textContent = "✓ Pro 会员已生效 · 全部高级组件解锁";
    }, 620);
  });

  // 02 Like Burst
  let liked = false, likes = 1287;
  $("#btn-like-burst").addEventListener("click", (e) => {
    liked = !liked;
    likes += liked ? 1 : -1;
    $("#like-heart").textContent = liked ? "♥" : "♡";
    $("#like-heart").style.color = liked ? "#fb7185" : "";
    $("#like-count").textContent = likes.toLocaleString("en-US");
    if (liked) {
      const colors = ["#fb7185", "#fbbf24", "#7dd3fc", "#c084fc", "#4ade80"];
      for (let i = 0; i < 10; i++) {
        const p = document.createElement("span");
        p.className = "burst-particle";
        const ang = (Math.PI * 2 * i) / 10;
        const dist = 26 + (i % 3) * 10;
        p.style.background = colors[i % colors.length];
        p.style.setProperty("--dx", `${Math.round(Math.cos(ang) * dist)}px`);
        p.style.setProperty("--dy", `${Math.round(Math.sin(ang) * dist)}px`);
        e.currentTarget.appendChild(p);
        setTimeout(() => p.remove(), 600);
      }
    }
  });

  // 03 Jelly Toggle
  $("#btn-jelly-toggle").addEventListener("click", (e) => {
    const on = e.currentTarget.classList.toggle("on");
    e.currentTarget.setAttribute("aria-checked", String(on));
    $("#jelly-room").classList.toggle("lit", on);
    $("#jelly-label").textContent = on ? "客厅主灯 · 已点亮（暖光）" : "客厅主灯 · 已关闭";
  });

  // 04 Hold to Confirm
  const holdBtn = $("#btn-hold-confirm");
  const holdFill = $("#hold-fill");
  const holdText = $("#hold-text");
  let holdRaf = null, holdStart = 0, holdDone = false;
  function cancelHold() {
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdRaf = null;
    if (!holdDone) {
      holdFill.style.width = "0%";
      holdText.textContent = "按住 0.9s 永久删除「生产备份.sql」";
    }
  }
  holdBtn.addEventListener("pointerdown", () => {
    if (holdDone) {
      holdDone = false;
      holdFill.style.width = "0%";
      $("#hold-badge").textContent = "防误触";
      holdText.textContent = "按住 0.9s 永久删除「生产备份.sql」";
      return;
    }
    holdStart = performance.now();
    const tick = (now) => {
      const pct = Math.min(100, ((now - holdStart) / 900) * 100);
      holdFill.style.width = `${pct}%`;
      holdText.textContent = `继续按住确认删除… ${Math.round(pct)}%`;
      if (pct >= 100) {
        holdDone = true;
        holdText.textContent = "✓ 已安全执行删除（点击复位）";
        $("#hold-badge").textContent = "已确认";
        showToast("✓ 长按蓄力完成，已执行删除");
      } else {
        holdRaf = requestAnimationFrame(tick);
      }
    };
    holdRaf = requestAnimationFrame(tick);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => holdBtn.addEventListener(ev, cancelHold));

  // 05 Magnetic Button (desktop fine pointer only)
  const magZone = $("#mag-zone");
  const magBtn = $("#btn-magnetic");
  magZone.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = magZone.getBoundingClientRect();
    const dx = Math.max(-18, Math.min(18, (e.clientX - (r.left + r.width / 2)) * 0.25));
    const dy = Math.max(-12, Math.min(12, (e.clientY - (r.top + r.height / 2)) * 0.25));
    magBtn.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  magZone.addEventListener("pointerleave", () => { magBtn.style.transform = "translate(0, 0)"; });
  magBtn.addEventListener("click", () => showToast("✓ 磁吸按钮点击触发"));

  // 06 Speed Dial
  const sdStage = $("#sd-stage");
  $("#btn-speed-dial").addEventListener("click", () => sdStage.classList.toggle("open"));
  $$("[data-sd]").forEach((b) => {
    b.addEventListener("click", () => {
      $("#sd-badge").textContent = b.dataset.sd;
      sdStage.classList.remove("open");
      showToast(`✓ 已执行：${b.dataset.sd}`);
    });
  });

  // ---------- MODULE 07: 12 MICRO-UX DETAILS ----------
  $("#m-elastic-switch").addEventListener("click", (e) => {
    const on = e.currentTarget.classList.toggle("on");
    $("#m-switch-txt").textContent = on ? "静音模式：开" : "静音模式：关";
  });
  $("#m-check-btn").addEventListener("click", (e) => {
    const el = e.currentTarget;
    el.classList.remove("checked");
    void el.offsetWidth;
    el.classList.add("checked");
  });
  $("#m-ripple-btn").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const c = document.createElement("span");
    c.className = "ripple-circle";
    const size = Math.max(r.width, r.height) * 0.45;
    c.style.width = c.style.height = `${size}px`;
    c.style.left = `${e.clientX - r.left - size / 2}px`;
    c.style.top = `${e.clientY - r.top - size / 2}px`;
    e.currentTarget.appendChild(c);
    setTimeout(() => c.remove(), 580);
  });
  let mLikes = 42;
  $("#m-like-btn").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    mLikes++;
    $("#m-like-num").textContent = mLikes;
    btn.style.transform = "scale(1.1)";
    setTimeout(() => { btn.style.transform = ""; }, 160);
  });
  $("#m-liquid-slider").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    const b = $("#m-slider-bubble");
    b.textContent = `${v}%`;
    b.style.left = `${v}%`;
    b.style.transform = "translateX(-50%) scale(1.15, 0.9)";
    clearTimeout(b._t);
    b._t = setTimeout(() => (b.style.transform = "translateX(-50%) scale(1)"), 120);
  });
  function rollCounter() {
    const el = $("#m-counter-val");
    const target = 128450 + Math.floor(Math.random() * 9000);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 700);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `¥${Math.round(target * eased).toLocaleString("en-US")}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $("#m-roll-btn").addEventListener("click", rollCounter);

  let isSkel = false;
  $("#m-skel-toggle").addEventListener("click", () => {
    isSkel = !isSkel;
    $("#m-skel-box").innerHTML = isSkel
      ? `<div class="skel-line" style="width:62%"></div><div class="skel-line" style="width:92%"></div><div class="skel-line" style="width:48%"></div>`
      : `<div style="font-size:13px;font-weight:700">Zero-CLS 实测卡片（固定 74px）</div><div style="font-size:11px;color:var(--text-secondary)">切换骨架态时下方按钮纹丝不动，杜绝布局跳动。</div>`;
  });
  $("#m-flip-scene").addEventListener("click", (e) => e.currentTarget.classList.toggle("flipped"));
  $("#m-burger-btn").addEventListener("click", (e) => {
    const open = e.currentTarget.classList.toggle("open");
    $("#m-burger-txt").textContent = open ? "菜单已展开（× 状态）" : "点击切换菜单形态";
  });
  const deckData = [
    ["01 · 点击切换卡片 →", "右侧露边提供天然滑动引导"],
    ["02 · 下一张提前露边", "不用等划完才突然冒出"],
    ["03 · 循环体验丝滑切卡", "持续强化内容可探索性"],
  ];
  let deckIdx = 0;
  $("#m-deck-wrap").addEventListener("click", () => {
    deckIdx = (deckIdx + 1) % deckData.length;
    const nextIdx = (deckIdx + 1) % deckData.length;
    $("#m-deck-front").innerHTML = `<strong style="font-size:12px">${deckData[deckIdx][0]}</strong><div style="font-size:11px;color:var(--text-secondary)">${deckData[deckIdx][1]}</div>`;
    $("#m-deck-next").innerHTML = `<strong style="font-size:12px">${deckData[nextIdx][0]}</strong><div style="font-size:11px;color:var(--text-secondary)">${deckData[nextIdx][1]}</div>`;
  });
  $$("[data-snap]").forEach((b) => {
    b.addEventListener("click", () => {
      const h = Number(b.dataset.snap);
      $("#m-snap-drawer").style.height = `${h}px`;
      $("#m-drawer-lbl").textContent = h === 44 ? "收起态 · Snap 1" : h === 74 ? "半屏停靠 · Snap 2" : "全屏展开 · Snap 3";
    });
  });

  // ---------- MODULE 08: DARK MODE 4 FIXES ----------
  const dmState = { bg: true, text: true, accent: true, elev: true };
  function syncDarkLab() {
    const onCount = Object.values(dmState).filter(Boolean).length;
    $("#dm-live-title").textContent = `✓ 商业级 Craft Dark（${onCount}/4 已开启）`;
    const p = $("#dm-live-panel");
    const c = $("#dm-live-card");
    p.style.background = dmState.bg ? "#0b0f19" : "#000000";
    c.style.background = dmState.bg ? "#141c2e" : "#000000";
    $("#dm-t1").style.color = dmState.text ? "#f1f5f9" : "#ffffff";
    $("#dm-t2").style.color = dmState.text ? "#94a3b8" : "#ffffff";
    $("#dm-t3").style.color = dmState.text ? "#64748b" : "#ffffff";
    const btn = $("#dm-live-btn");
    btn.style.background = dmState.accent ? "#a8b5e8" : "#0066ff";
    btn.style.color = dmState.accent ? "#0c1222" : "#ffffff";
    $("#dm-elev-ladder").style.opacity = dmState.elev ? "1" : "0.28";
  }
  $$("[data-dm]").forEach((b) => {
    b.addEventListener("click", () => {
      const k = b.dataset.dm;
      dmState[k] = !dmState[k];
      b.classList.toggle("active", dmState[k]);
      b.textContent = `${dmState[k] ? "✓" : "○"} ${b.textContent.slice(2)}`;
      syncDarkLab();
    });
  });

  // ---------- MODULE 09: LIQUID GLASS 4 STEPS ----------
  const glassCard = $("#glass-aural-card");
  const gSteps = new Set([1, 2, 3, 4]);
  const gNames = { 1: "通透", 2: "边缘折射", 3: "光影厚度", 4: "动态响应" };
  function syncGlass() {
    [1, 2, 3, 4].forEach((n) => glassCard.classList.toggle(`step-${n}`, gSteps.has(n)));
    const active = [1, 2, 3, 4].filter((n) => gSteps.has(n)).map((n) => gNames[n]);
    $("#glass-step-readout").textContent = active.length ? `当前生效：${active.join(" + ")}` : "当前生效：普通不透明深色卡片";
  }
  $$("#glass-step-tabs [data-gstep]").forEach((t) => {
    t.addEventListener("click", () => {
      const n = Number(t.dataset.gstep);
      gSteps.has(n) ? gSteps.delete(n) : gSteps.add(n);
      t.classList.toggle("active", gSteps.has(n));
      syncGlass();
    });
  });
  let gPlaying = false;
  $("#glass-play-btn").addEventListener("click", (e) => {
    gPlaying = !gPlaying;
    e.currentTarget.textContent = gPlaying ? "❚❚ 暂停" : "▶ 播放";
  });
  $("#glass-stage").addEventListener("pointermove", (e) => {
    if (!gSteps.has(4) || e.pointerType !== "mouse") return;
    const r = glassCard.getBoundingClientRect();
    const rx = Math.max(-6, Math.min(6, ((e.clientY - (r.top + r.height / 2)) / r.height) * -8));
    const ry = Math.max(-8, Math.min(8, ((e.clientX - (r.left + r.width / 2)) / r.width) * 10));
    glassCard.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  $("#glass-stage").addEventListener("pointerleave", () => { glassCard.style.transform = ""; });
  $("#goo-slider").addEventListener("input", (e) => {
    const d = Number(e.target.value);
    $("#goo-left").style.transform = `translateX(${-d}px)`;
    $("#goo-right").style.transform = `translateX(${d}px)`;
  });
})();
