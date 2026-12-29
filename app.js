(function () {
  "use strict";

  const UDHAAR_STORAGE_KEY = "bolbill_udhaar_v1";
  const PAID_STORAGE_KEY = "bolbill_paid_v1";
  const MAX_STORED_ENTRIES = 500;
  const MAX_MONEY = 1000000000;
  const MAX_WHATSAPP_CHARS = 1500;
  const TRACE_STEP_META = [
    { target: "step1Section", jumpLabel: "Open Step 01 ↓" },
    { target: "step1Section", jumpLabel: "Open Step 01 ↓" },
    { target: "billSection", jumpLabel: "Open Step 02 ↓" },
    { target: "billSection", jumpLabel: "Open Step 02 ↓" },
    { target: "reminderSection", jumpLabel: "Open Step 04 ↓" },
  ];
  const SPEECH_ERROR_LABELS = {
    "not-allowed": "mic blocked",
    "service-not-allowed": "mic blocked",
    "no-speech": "no speech",
    "audio-capture": "no mic",
    network: "network error",
    aborted: "stopped",
  };

  const SAMPLES = {
    tanglish:
      "2 kg arisi @60, 1L paal 30, 500g paruppu 120, 2 packet biscuit 20 each",
    hinglish:
      "do kilo chawal 60 rupaye, ek litre doodh 30, 500g daal 120, 2 packet biscuit 20 each",
  };

  const PLACEHOLDERS = {
    tanglish: "Example: 2 kilo arisi @60, 1 litre paal 30, 500g paruppu 120",
    hinglish: "Example: do kilo chawal 60 rupaye, ek litre doodh 30, 500g daal 120",
  };

  const UNITS = [
    "kg",
    "g",
    "L",
    "ml",
    "packet",
    "piece",
    "dozen",
    "bottle",
    "bag",
    "box",
    "bundle",
  ];

  const parser = window.BolbillParser;
  if (!parser) {
    throw new Error("BolbillParser failed to load");
  }

  let state = {
    lang: "tanglish",
    parseMode: "local",
    byoApiKey: "",
    billItems: [],
    isSample: false,
    udhaarEntries: loadList(UDHAAR_STORAGE_KEY, isValidUdhaarEntry),
    paidEntries: loadList(PAID_STORAGE_KEY, isValidPaidEntry),
    reminderEditedManually: false,
    traceStep: 0,
    activeStepperStep: 1,
    nextId: 1,
  };

  let recognition = null;
  let isListening = false;
  let toastTimer = null;
  let toastActionHandler = null;
  let parsePreviewTimer = null;

  const els = {
    langBtns: Array.from(document.querySelectorAll(".lang-btn")),
    exampleChips: Array.from(document.querySelectorAll(".example-chip")),
    sampleBtn: document.getElementById("sampleBtn"),
    todayTotal: document.getElementById("todayTotal"),
    todaySub: document.getElementById("todaySub"),
    totalPending: document.getElementById("totalPending"),
    pendingSub: document.getElementById("pendingSub"),
    speakBtn: document.getElementById("speakBtn"),
    speakBtnLabel: document.getElementById("speakBtnLabel"),
    voiceStatus: document.getElementById("voiceStatus"),
    orderInput: document.getElementById("orderInput"),
    parsePreview: document.getElementById("parsePreview"),
    parseBtn: document.getElementById("parseBtn"),
    clearInputBtn: document.getElementById("clearInputBtn"),
    modeBtns: Array.from(document.querySelectorAll(".mode-btn")),
    byoKeyPanel: document.getElementById("byoKeyPanel"),
    byoApiKeyInput: document.getElementById("byoApiKeyInput"),
    clearByoKeyBtn: document.getElementById("clearByoKeyBtn"),
    unparsedBox: document.getElementById("unparsedBox"),
    proofProvider: document.getElementById("proofProvider"),
    proofEngine: document.getElementById("proofEngine"),
    proofLatency: document.getElementById("proofLatency"),
    proofStatus: document.getElementById("proofStatus"),
    proofVoice: document.getElementById("proofVoice"),
    billSection: document.getElementById("billSection"),
    addLineBtn: document.getElementById("addLineBtn"),
    sampleBanner: document.getElementById("sampleBanner"),
    removeSampleBtn: document.getElementById("removeSampleBtn"),
    billEmpty: document.getElementById("billEmpty"),
    billList: document.getElementById("billList"),
    billItemCount: document.getElementById("billItemCount"),
    grandTotal: document.getElementById("grandTotal"),
    savePaidBtn: document.getElementById("savePaidBtn"),
    clearBillBtn: document.getElementById("clearBillBtn"),
    customerNameInput: document.getElementById("customerNameInput"),
    customerSuggestions: document.getElementById("customerSuggestions"),
    saveUdhaarBtn: document.getElementById("saveUdhaarBtn"),
    udhaarEmpty: document.getElementById("udhaarEmpty"),
    customerList: document.getElementById("customerList"),
    todayLogDetails: document.getElementById("todayLogDetails"),
    todayLogCount: document.getElementById("todayLogCount"),
    todayLogList: document.getElementById("todayLogList"),
    reminderCustomerSelect: document.getElementById("reminderCustomerSelect"),
    reminderNameInput: document.getElementById("reminderNameInput"),
    reminderAmountInput: document.getElementById("reminderAmountInput"),
    reminderText: document.getElementById("reminderText"),
    speakReminderBtn: document.getElementById("speakReminderBtn"),
    stopSpeakBtn: document.getElementById("stopSpeakBtn"),
    whatsappReminderLink: document.getElementById("whatsappReminderLink"),
    shareReminderBtn: document.getElementById("shareReminderBtn"),
    copyReminderBtn: document.getElementById("copyReminderBtn"),
    ttsStatus: document.getElementById("ttsStatus"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
    toastActionBtn: document.getElementById("toastActionBtn"),
    stepperBtns: Array.from(document.querySelectorAll(".stepper-btn")),
    stepperStatus1: document.getElementById("stepperStatus1"),
    stepperStatus2: document.getElementById("stepperStatus2"),
    stepperStatus3: document.getElementById("stepperStatus3"),
    stepperStatus4: document.getElementById("stepperStatus4"),
    traceNodes: Array.from(document.querySelectorAll(".trace-node")),
    traceCounter: document.getElementById("traceCounter"),
    traceStage: document.getElementById("traceStage"),
    traceSourceBadge: document.getElementById("traceSourceBadge"),
    traceLatencyChip: document.getElementById("traceLatencyChip"),
    traceStageTitle: document.getElementById("traceStageTitle"),
    traceStageCaption: document.getElementById("traceStageCaption"),
    traceStageVisual: document.getElementById("traceStageVisual"),
    tracePrevBtn: document.getElementById("tracePrevBtn"),
    traceNextBtn: document.getElementById("traceNextBtn"),
    traceJumpBtn: document.getElementById("traceJumpBtn"),
    decisionBtns: Array.from(document.querySelectorAll(".decision-btn")),
  };

  function isValidDateString(value) {
    if (typeof value !== "string" || value.length === 0 || value.length > 64) {
      return false;
    }
    return !Number.isNaN(new Date(value).getTime());
  }

  function clampNumber(value, maxVal) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(num, maxVal);
  }

  function isValidUdhaarEntry(entry) {
    return (
      Boolean(entry) &&
      typeof entry === "object" &&
      !Array.isArray(entry) &&
      typeof entry.customer === "string" &&
      entry.customer.trim().length > 0 &&
      entry.customer.length <= 120 &&
      Number.isFinite(Number(entry.amount)) &&
      Number(entry.amount) >= 0 &&
      Number(entry.amount) <= MAX_MONEY &&
      isValidDateString(entry.createdAt) &&
      (entry.itemsSummary === undefined || typeof entry.itemsSummary === "string")
    );
  }

  function isValidPaidEntry(entry) {
    return (
      Boolean(entry) &&
      typeof entry === "object" &&
      !Array.isArray(entry) &&
      Number.isFinite(Number(entry.amount)) &&
      Number(entry.amount) >= 0 &&
      Number(entry.amount) <= MAX_MONEY &&
      isValidDateString(entry.createdAt) &&
      (entry.itemsSummary === undefined || typeof entry.itemsSummary === "string")
    );
  }

  function makeId() {
    state.nextId += 1;
    return `item-${Date.now()}-${state.nextId}`;
  }

  function loadList(storageKey, validator) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const filtered = validator ? parsed.filter(validator) : parsed;
      return filtered.slice(0, MAX_STORED_ENTRIES);
    } catch {
      return [];
    }
  }

  function saveList(storageKey, data) {
    try {
      const bounded = Array.isArray(data) ? data.slice(0, MAX_STORED_ENTRIES) : [];
      localStorage.setItem(storageKey, JSON.stringify(bounded));
    } catch {
      showToast("Could not save to browser storage.");
    }
  }

  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.classList.remove("show", "has-action");
    els.toastActionBtn.hidden = true;
    els.toastActionBtn.textContent = "";
    toastActionHandler = null;
  }

  function showToast(message, action) {
    clearTimeout(toastTimer);
    els.toastText.textContent = message;
    if (action && typeof action.onClick === "function" && action.label) {
      toastActionHandler = action.onClick;
      els.toastActionBtn.textContent = action.label;
      els.toastActionBtn.hidden = false;
      els.toast.classList.add("has-action");
    } else {
      toastActionHandler = null;
      els.toastActionBtn.hidden = true;
      els.toastActionBtn.textContent = "";
      els.toast.classList.remove("has-action");
    }
    els.toast.classList.add("show");
    toastTimer = setTimeout(hideToast, action ? 5200 : 2800);
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function scrollIntoViewRespectingMotion(el, block) {
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block,
    });
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function localDateKey(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function measureParse(text) {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const result = parser.parseBillText(text);
    const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
    return { result, latencyMs: Math.max(0.1, t1 - t0) };
  }

  function formatLatency(ms) {
    if (!Number.isFinite(ms)) return "—";
    return ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
  }

  function updateEngineProof(opts) {
    if (!els.proofStatus) return;
    if (opts.provider) els.proofProvider.textContent = opts.provider;
    if (opts.engine) els.proofEngine.textContent = opts.engine;
    if (opts.latencyMs !== undefined) {
      els.proofLatency.textContent =
        opts.latencyMs === null ? "—" : formatLatency(opts.latencyMs);
    }
    if (opts.status) {
      els.proofStatus.textContent = opts.status;
      els.proofStatus.className = opts.tone
        ? `proof-status ${opts.tone}`
        : "proof-status";
    }
  }

  function updateVoiceCapabilityProof() {
    if (!els.proofVoice) return;
    const hasStt = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    const hasTts = "speechSynthesis" in window;
    const locale = state.lang === "hinglish" ? "hi-IN" : "ta-IN";
    const sttLabel = hasStt ? `Speech input ready (${locale})` : "No speech input (typing fallback active)";
    const ttsLabel = hasTts ? "read-aloud ready" : "no read-aloud (Share/Copy active)";
    els.proofVoice.textContent = `${sttLabel}; ${ttsLabel}. Browser-built-in only, no external keys.`;
  }

  function setLanguage(lang, options) {
    const keepManualReminder = options && options.keepManualReminder;
    state.lang = lang === "hinglish" ? "hinglish" : "tanglish";
    els.langBtns.forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    els.orderInput.placeholder = PLACEHOLDERS[state.lang];
    updateVoiceCapabilityProof();
    if (!keepManualReminder) {
      state.reminderEditedManually = false;
    }
    updateReminderPreview();
    renderTrace();
  }

  function getBillTotal() {
    return parser.roundMoney(
      state.billItems.reduce(
        (sum, item) => sum + parser.computeLineTotal(item.quantity, item.unit, item.price),
        0
      )
    );
  }

  function getPendingGroups() {
    const groups = new Map();
    for (const entry of state.udhaarEntries) {
      if (entry.paid) continue;
      const displayName = entry.customer.trim();
      const key = displayName.toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          customer: displayName,
          hasCapitalized: displayName !== displayName.toLowerCase(),
          total: 0,
          latestDate: entry.createdAt,
          entries: [],
        });
      }
      const group = groups.get(key);
      if (!group.hasCapitalized && displayName !== displayName.toLowerCase()) {
        group.customer = displayName;
        group.hasCapitalized = true;
      }
      group.total = parser.roundMoney(group.total + Number(entry.amount || 0));
      group.entries.push(entry);
      if (entry.createdAt > group.latestDate) {
        group.latestDate = entry.createdAt;
      }
    }
    return Array.from(groups.values()).sort((a, b) =>
      b.latestDate.localeCompare(a.latestDate)
    );
  }

  function getTodayStats() {
    const today = localDateKey();
    let total = 0;
    let count = 0;

    for (const entry of state.udhaarEntries) {
      if (localDateKey(entry.createdAt) === today) {
        total += Number(entry.amount || 0);
        count += 1;
      }
    }

    for (const entry of state.paidEntries) {
      if (localDateKey(entry.createdAt) === today) {
        total += Number(entry.amount || 0);
        count += 1;
      }
    }

    return {
      total: parser.roundMoney(total),
      count,
    };
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "";
    }
  }

  function renderTodayLog() {
    if (!els.todayLogDetails || !els.todayLogList) return;
    const today = localDateKey();
    const rows = [];

    for (const entry of state.paidEntries) {
      if (localDateKey(entry.createdAt) !== today) continue;
      rows.push({
        createdAt: entry.createdAt,
        title: "Paid bill",
        summary: entry.itemsSummary || "Cash bill",
        amount: Number(entry.amount || 0),
        kind: "paid",
        kindLabel: "Paid",
      });
    }

    for (const entry of state.udhaarEntries) {
      if (localDateKey(entry.createdAt) !== today) continue;
      rows.push({
        createdAt: entry.createdAt,
        title: entry.customer.trim(),
        summary: entry.itemsSummary || "Udhaar bill",
        amount: Number(entry.amount || 0),
        kind: entry.paid ? "paid" : "pending",
        kindLabel: entry.paid ? "Settled" : "Udhaar",
      });
    }

    rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    els.todayLogDetails.hidden = rows.length === 0;
    els.todayLogCount.textContent =
      rows.length === 1 ? "1 bill" : `${rows.length} bills`;

    els.todayLogList.innerHTML = rows
      .map(
        (r) => `
          <li class="today-log-item">
            <div class="today-log-meta">
              <span class="today-log-title">${escapeHtml(r.title)}</span>
              <span class="log-pill log-pill-${r.kind}">${r.kindLabel}</span>
              <span class="today-log-sub">${escapeHtml(r.summary)}</span>
            </div>
            <strong class="money-figure">₹${parser.formatRupees(r.amount)}</strong>
          </li>
        `
      )
      .join("");
  }

  function updateSummaryStats() {
    const today = getTodayStats();
    els.todayTotal.textContent = `₹${parser.formatRupees(today.total)}`;
    els.todaySub.textContent =
      today.count === 1 ? "1 bill today" : `${today.count} bills today`;

    const groups = getPendingGroups();
    const totalPending = parser.roundMoney(
      groups.reduce((sum, g) => sum + g.total, 0)
    );
    els.totalPending.textContent = `₹${parser.formatRupees(totalPending)}`;
    if (groups.length === 0) {
      els.pendingSub.textContent = "All clear";
    } else if (groups.length === 1) {
      els.pendingSub.textContent = "1 customer pending";
    } else {
      els.pendingSub.textContent = `${groups.length} customers pending`;
    }
    renderTodayLog();
    updateStepperStatus();
    renderTrace();
  }

  function clearParsePreview() {
    clearTimeout(parsePreviewTimer);
    if (!els.parsePreview) return;
    els.parsePreview.hidden = true;
    els.parsePreview.textContent = "";
    els.parsePreview.className = "parse-preview";
  }

  function scheduleParsePreview() {
    clearTimeout(parsePreviewTimer);
    const text = els.orderInput.value.trim();
    if (!text) {
      clearParsePreview();
      return;
    }
    parsePreviewTimer = setTimeout(() => {
      const { result, latencyMs } = measureParse(text);
      const totalParts = result.items.length + result.unparsed.length;
      if (result.items.length === 0) {
        updateEngineProof({
          provider: "Local browser · 0 keys",
          engine: "BolbillParser v1.0",
          latencyMs,
          status: "No match yet",
          tone: "warn",
        });
        els.parsePreview.hidden = false;
        els.parsePreview.className = "parse-preview warn";
        els.parsePreview.textContent =
          "Keep typing item, quantity, and rate — e.g. 2 kg arisi @60";
        return;
      }
      updateEngineProof({
        provider: "Local browser · 0 keys",
        engine: "BolbillParser v1.0",
        latencyMs,
        status:
          result.unparsed.length > 0
            ? `Preview ${result.items.length}/${totalParts}`
            : `Preview ${result.items.length}/${totalParts}`,
        tone: result.unparsed.length > 0 ? "warn" : "ok",
      });
      const countLabel =
        result.items.length === 1 ? "1 item" : `${result.items.length} items`;
      const warnSuffix =
        result.unparsed.length > 0
          ? ` (${result.unparsed.length} part needs a check)`
          : "";
      els.parsePreview.hidden = false;
      els.parsePreview.className =
        result.unparsed.length > 0 ? "parse-preview warn" : "parse-preview";
      els.parsePreview.textContent = `Preview: ${countLabel} · ₹${parser.formatRupees(
        result.total
      )}${warnSuffix} — tap Make bill or Ctrl+Enter`;
    }, 220);
  }

  function setParseMode(mode) {
    state.parseMode = mode === "live" ? "live" : "local";
    els.modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === state.parseMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (els.byoKeyPanel) {
      els.byoKeyPanel.hidden = state.parseMode !== "live";
    }
    if (state.parseMode === "local") {
      updateEngineProof({
        provider: "Local parser (default, offline)",
        engine: "BolbillParser v1.0",
        status: "Ready",
        tone: "ok",
      });
    } else {
      updateEngineProof({
        provider: state.byoApiKey.trim()
          ? "OpenAI · BYO key"
          : "Local parser (default, offline)",
        engine: state.byoApiKey.trim()
          ? "gpt-4o-mini (live ready)"
          : "BolbillParser v1.0 (no key)",
        status: state.byoApiKey.trim() ? "Key set (memory)" : "Key needed",
        tone: state.byoApiKey.trim() ? "ok" : "warn",
      });
    }
  }

  function applyParsedResult(outcome, isSampleLoad, shouldScroll) {
    const result = outcome.result;
    const isLive = outcome.modeUsed === "live";
    const totalParts = result.items.length + result.unparsed.length;
    const messages = [];
    if (outcome.fallbackReason) {
      messages.push(outcome.fallbackReason);
    }

    if (result.items.length === 0) {
      updateEngineProof({
        provider: outcome.provider,
        engine: outcome.engine,
        latencyMs: outcome.latencyMs,
        status: outcome.fallbackReason ? "Fallback · no match" : "No match",
        tone: "warn",
      });
      messages.push(
        "Could not read an item and rate yet. Try: 2 kilo arisi @60, 1 litre paal 30"
      );
      els.unparsedBox.hidden = false;
      els.unparsedBox.textContent = messages.join(" ");
      return;
    }

    state.billItems = result.items.map((item) => ({
      id: makeId(),
      item: item.item,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
    }));
    state.isSample = Boolean(isSampleLoad);

    const baseStatus = isSampleLoad
      ? `Sample · ${result.items.length}/${totalParts} (unsaved)`
      : isLive
      ? result.unparsed.length > 0
        ? `Live AI partial ${result.items.length}/${totalParts}`
        : `Live AI parsed ${result.items.length}/${totalParts}`
      : result.unparsed.length > 0
      ? `Partial ${result.items.length}/${totalParts}`
      : `Parsed ${result.items.length}/${totalParts}`;
    const statusLabel = outcome.fallbackReason
      ? `Local fallback · ${result.items.length}/${totalParts}`
      : baseStatus;

    updateEngineProof({
      provider: outcome.provider,
      engine: outcome.engine,
      latencyMs: outcome.latencyMs,
      status: statusLabel,
      tone: outcome.fallbackReason || result.unparsed.length > 0 ? "warn" : "ok",
    });

    if (result.unparsed.length > 0) {
      messages.push(`Check these words by hand: ${result.unparsed.join(", ")}`);
    }
    if (messages.length > 0) {
      els.unparsedBox.hidden = false;
      els.unparsedBox.textContent = messages.join(" ");
    } else {
      els.unparsedBox.hidden = true;
      els.unparsedBox.textContent = "";
    }

    renderBill();
    showToast(
      outcome.fallbackReason
        ? outcome.fallbackReason
        : isSampleLoad
        ? `Sample bill loaded (₹${parser.formatRupees(result.total)}, unsaved).`
        : isLive
        ? `Live AI parsed ${result.items.length} item${result.items.length === 1 ? "" : "s"}.`
        : `Bill ready with ${result.items.length} item${result.items.length === 1 ? "" : "s"}.`
    );

    if (shouldScroll) {
      const rect = els.billSection.getBoundingClientRect();
      const outOfView = rect.top < 64 || rect.bottom > window.innerHeight + 80;
      if (window.innerWidth < 920 || (isSampleLoad && outOfView)) {
        scrollIntoViewRespectingMotion(els.billSection, "start");
      }
    }
  }

  function parseInputIntoBill(isSampleLoad, shouldScroll) {
    clearParsePreview();
    const text = els.orderInput.value.trim();
    if (!text) {
      showToast("Speak or type an item first.");
      els.orderInput.focus();
      return;
    }

    if (state.parseMode !== "live") {
      const { result, latencyMs } = measureParse(text);
      applyParsedResult(
        {
          result,
          modeUsed: "local",
          provider: "Local parser (default, offline)",
          engine: "BolbillParser v1.0",
          latencyMs,
          fallbackReason: null,
        },
        isSampleLoad,
        shouldScroll
      );
      return;
    }

    els.parseBtn.disabled = true;
    updateEngineProof({
      provider: state.byoApiKey.trim()
        ? "OpenAI · BYO key"
        : "Local parser (default, offline)",
      engine: state.byoApiKey.trim() ? "gpt-4o-mini (calling...)" : "BolbillParser v1.0",
      latencyMs: null,
      status: state.byoApiKey.trim() ? "Calling live LLM..." : "Falling back...",
      tone: "warn",
    });

    parser
      .parseBillWithMode(text, {
        mode: "live",
        apiKey: state.byoApiKey,
      })
      .then((outcome) => {
        applyParsedResult(outcome, isSampleLoad, shouldScroll);
      })
      .finally(() => {
        els.parseBtn.disabled = false;
      });
  }

  function loadSampleBill() {
    els.orderInput.value = SAMPLES[state.lang];
    parseInputIntoBill(true, true);
  }

  function clearBill() {
    state.billItems = [];
    state.isSample = false;
    els.unparsedBox.hidden = true;
    els.unparsedBox.textContent = "";
    renderBill();
  }

  function addManualLine() {
    state.billItems.push({
      id: makeId(),
      item: "",
      quantity: 1,
      unit: "piece",
      price: 0,
    });
    state.isSample = false;
    renderBill();
    const lastInput = els.billList.querySelector(
      ".bill-row:last-child .bill-item-name"
    );
    if (lastInput) lastInput.focus();
  }

  function updateBillTotalsOnly() {
    const count = state.billItems.length;
    els.billItemCount.textContent = count === 1 ? "1 item" : `${count} items`;
    els.grandTotal.textContent = `₹${parser.formatRupees(getBillTotal())}`;
    updateStepperStatus();
  }

  function renderBill() {
    const hasItems = state.billItems.length > 0;
    els.billEmpty.hidden = hasItems;
    els.billList.hidden = !hasItems;
    els.clearBillBtn.hidden = !hasItems;
    els.sampleBanner.hidden = !state.isSample;

    els.billList.innerHTML = "";
    state.billItems.forEach((row, index) => {
      const lineTotal = parser.computeLineTotal(row.quantity, row.unit, row.price);
      const rateLabel = parser.getRateLabel(row.unit);
      const unitOptions = UNITS.includes(row.unit)
        ? UNITS
        : [row.unit, ...UNITS];
      const safeId = escapeHtml(row.id);
      const rowNum = String(index + 1).padStart(2, "0");

      const el = document.createElement("div");
      el.className = "bill-row";
      el.dataset.id = row.id;
      el.innerHTML = `
        <div class="bill-row-top">
          <span class="bill-row-index" aria-hidden="true">${rowNum}</span>
          <input
            type="text"
            id="${safeId}-item"
            class="bill-item-name"
            data-field="item"
            value="${escapeHtml(row.item)}"
            placeholder="Item name"
            aria-label="Item ${index + 1} name"
          >
          <button type="button" class="btn btn-danger-soft btn-pill btn-sm bill-remove-btn" data-action="remove" aria-label="Remove ${escapeHtml(row.item.trim() || `item ${index + 1}`)}">
            <svg class="btn-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
            <span class="btn-label-hide-xs">Remove</span>
          </button>
        </div>
        <div class="bill-controls">
          <div class="mini-field">
            <label for="${safeId}-qty">Qty</label>
            <input id="${safeId}-qty" class="money-figure" type="number" min="0" step="any" data-field="quantity" value="${escapeHtml(row.quantity)}">
          </div>
          <div class="mini-field">
            <label for="${safeId}-unit">Unit</label>
            <select id="${safeId}-unit" data-field="unit">
              ${unitOptions
                .map(
                  (u) =>
                    `<option value="${escapeHtml(u)}"${u === row.unit ? " selected" : ""}>${escapeHtml(u)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="mini-field bill-rate-field">
            <label for="${safeId}-price" data-role="rate-label">${escapeHtml(rateLabel)}</label>
            <input id="${safeId}-price" class="money-figure" type="number" min="0" step="any" data-field="price" value="${escapeHtml(row.price)}">
          </div>
          <div class="bill-line-total-box">
            <div class="bill-line-total-label">Line total</div>
            <div class="bill-line-total">₹${parser.formatRupees(lineTotal)}</div>
          </div>
        </div>
      `;
      els.billList.appendChild(el);
    });

    updateBillTotalsOnly();
    renderTrace();
  }

  function getValidBillData() {
    const unnamedWithAmount = state.billItems.find(
      (item) =>
        !item.item.trim() &&
        parser.computeLineTotal(item.quantity, item.unit, item.price) > 0
    );
    const validItems = state.billItems.filter(
      (item) => item.item.trim() && item.quantity > 0 && item.price >= 0
    );
    const total = parser.roundMoney(
      validItems.reduce(
        (sum, item) => sum + parser.computeLineTotal(item.quantity, item.unit, item.price),
        0
      )
    );
    const itemsSummary = validItems
      .map((i) => `${i.quantity} ${i.unit} ${i.item.trim()}`)
      .join(", ");
    return { validItems, total, itemsSummary, unnamedWithAmount };
  }

  function focusBillRowItem(rowId) {
    const input = els.billList.querySelector(
      `.bill-row[data-id="${CSS.escape(rowId)}"] .bill-item-name`
    );
    if (input) input.focus();
  }

  function resetDraftAfterSave() {
    clearParsePreview();
    state.billItems = [];
    state.isSample = false;
    els.orderInput.value = "";
    els.unparsedBox.hidden = true;
    els.unparsedBox.textContent = "";
    renderBill();
  }

  function savePaidBill() {
    const { total, itemsSummary, unnamedWithAmount } = getValidBillData();
    if (unnamedWithAmount) {
      showToast("Add a name for each priced item before saving.");
      focusBillRowItem(unnamedWithAmount.id);
      return;
    }
    if (state.billItems.length === 0 || total <= 0) {
      showToast("Add bill items with a rate first.");
      return;
    }

    const entry = {
      id: `paid-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      amount: total,
      createdAt: new Date().toISOString(),
      itemsSummary,
    };

    state.paidEntries.unshift(entry);
    saveList(PAID_STORAGE_KEY, state.paidEntries);
    resetDraftAfterSave();
    updateSummaryStats();
    showToast(`Saved ₹${parser.formatRupees(total)} paid bill for today.`);
  }

  function saveUdhaar() {
    const customer = els.customerNameInput.value.trim();
    const { total, itemsSummary, unnamedWithAmount } = getValidBillData();

    if (unnamedWithAmount) {
      showToast("Add a name for each priced item before saving.");
      focusBillRowItem(unnamedWithAmount.id);
      return;
    }

    if (state.billItems.length === 0 || total <= 0) {
      showToast("Add bill items with a rate before saving udhaar.");
      return;
    }

    if (!customer) {
      showToast("Type the customer name first.");
      els.customerNameInput.focus();
      return;
    }

    const entry = {
      id: `udhaar-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customer,
      amount: total,
      createdAt: new Date().toISOString(),
      paid: false,
      itemsSummary,
    };

    state.udhaarEntries.unshift(entry);
    saveList(UDHAAR_STORAGE_KEY, state.udhaarEntries);

    els.customerNameInput.value = "";
    resetDraftAfterSave();
    renderUdhaar();
    selectReminderCustomer(customer);
    showToast(`Saved ₹${parser.formatRupees(total)} udhaar for ${customer}.`);
  }

  function markCustomerPaid(customerKey, cardIndex) {
    const changedIds = [];
    let name = "";
    for (const entry of state.udhaarEntries) {
      if (!entry.paid && entry.customer.trim().toLowerCase() === customerKey) {
        entry.paid = true;
        entry.paidAt = new Date().toISOString();
        changedIds.push(entry.id);
        if (!name || (name === name.toLowerCase() && entry.customer !== entry.customer.toLowerCase())) {
          name = entry.customer.trim();
        }
      }
    }
    if (changedIds.length === 0) return;

    saveList(UDHAAR_STORAGE_KEY, state.udhaarEntries);
    renderUdhaar();

    if (els.reminderNameInput.value.trim().toLowerCase() === customerKey) {
      els.reminderNameInput.value = "";
      els.reminderAmountInput.value = "";
      els.reminderCustomerSelect.value = "";
      state.reminderEditedManually = false;
      updateReminderPreview();
    }

    const cards = Array.from(els.customerList.querySelectorAll(".customer-card"));
    if (cards.length > 0) {
      const targetCard = cards[Math.min(cardIndex || 0, cards.length - 1)];
      const nextBtn = targetCard.querySelector("[data-action='remind']");
      if (nextBtn) nextBtn.focus();
    } else {
      els.customerNameInput.focus();
    }

    showToast(`Marked ${name} as paid.`, {
      label: "Undo",
      onClick: () => {
        const idSet = new Set(changedIds);
        for (const entry of state.udhaarEntries) {
          if (idSet.has(entry.id)) {
            entry.paid = false;
            delete entry.paidAt;
          }
        }
        saveList(UDHAAR_STORAGE_KEY, state.udhaarEntries);
        renderUdhaar();
        selectReminderCustomer(name);
        showToast(`Restored ${name}'s pending udhaar.`);
      },
    });
  }

  function selectReminderCustomer(customerName) {
    const key = (customerName || "").trim().toLowerCase();
    const groups = getPendingGroups();
    const match = groups.find((g) => g.key === key);
    if (!match) return;

    els.reminderCustomerSelect.value = match.key;
    els.reminderNameInput.value = match.customer;
    els.reminderAmountInput.value = String(match.total);
    state.reminderEditedManually = false;
    updateReminderPreview();
  }

  function renderUdhaar() {
    updateSummaryStats();
    const groups = getPendingGroups();

    // Customer autocomplete datalist
    const seenNames = new Set();
    els.customerSuggestions.innerHTML = "";
    for (const entry of state.udhaarEntries) {
      const clean = entry.customer.trim();
      const lower = clean.toLowerCase();
      if (!clean || seenNames.has(lower)) continue;
      seenNames.add(lower);
      const opt = document.createElement("option");
      opt.value = clean;
      els.customerSuggestions.appendChild(opt);
    }

    // Reminder dropdown
    const prevSelected = els.reminderCustomerSelect.value;
    els.reminderCustomerSelect.innerHTML =
      '<option value="">Pick a pending customer</option>';
    for (const g of groups) {
      const opt = document.createElement("option");
      opt.value = g.key;
      opt.textContent = `${g.customer}, ₹${parser.formatRupees(g.total)}`;
      els.reminderCustomerSelect.appendChild(opt);
    }
    if (groups.some((g) => g.key === prevSelected)) {
      els.reminderCustomerSelect.value = prevSelected;
    }

    // Pending customer cards
    const hasPending = groups.length > 0;
    els.udhaarEmpty.hidden = hasPending;
    els.customerList.hidden = !hasPending;
    els.customerList.innerHTML = "";

    for (const g of groups) {
      const card = document.createElement("div");
      card.className = "customer-card";
      card.dataset.customerKey = g.key;
      const billsLabel = g.entries.length === 1 ? "1 bill" : `${g.entries.length} bills`;

      card.innerHTML = `
        <div class="customer-card-top">
          <div>
            <p class="customer-name">${escapeHtml(g.customer)}</p>
            <p class="customer-meta">
              <span>Latest: ${escapeHtml(formatDateShort(g.latestDate))}</span>
              <span class="bills-pill">${billsLabel}</span>
            </p>
          </div>
          <div class="customer-amount">₹${parser.formatRupees(g.total)}</div>
        </div>
        <ul class="customer-details">
          ${g.entries
            .map(
              (entry) => `
                <li class="customer-entry">
                  <span>${escapeHtml(formatDateShort(entry.createdAt))} · ${escapeHtml(entry.itemsSummary || "Bill")}</span>
                  <strong>₹${parser.formatRupees(entry.amount)}</strong>
                </li>
              `
            )
            .join("")}
        </ul>
        <div class="customer-actions">
          <button type="button" class="btn btn-soft btn-pill btn-sm" data-action="remind">
            <svg class="btn-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
            <span>Remind</span>
          </button>
          <button type="button" class="btn btn-primary btn-pill btn-sm" data-action="paid">
            <svg class="btn-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.2 4.2L19 7"/>
            </svg>
            <span>Mark paid</span>
          </button>
        </div>
      `;
      els.customerList.appendChild(card);
    }
  }

  function syncReminderActions() {
    const text = els.reminderText.value.trim();
    const hasText = text.length > 0;
    els.speakReminderBtn.disabled = !hasText;
    els.shareReminderBtn.disabled = !hasText;
    els.copyReminderBtn.disabled = !hasText;
    if (els.whatsappReminderLink) {
      if (hasText) {
        const waText = text.slice(0, MAX_WHATSAPP_CHARS);
        els.whatsappReminderLink.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
        els.whatsappReminderLink.removeAttribute("aria-disabled");
        els.whatsappReminderLink.classList.remove("is-disabled");
        els.whatsappReminderLink.tabIndex = 0;
      } else {
        els.whatsappReminderLink.href = "https://wa.me/";
        els.whatsappReminderLink.setAttribute("aria-disabled", "true");
        els.whatsappReminderLink.classList.add("is-disabled");
        els.whatsappReminderLink.tabIndex = -1;
      }
    }
    updateStepperStatus();
  }

  function updateReminderPreview() {
    if (!state.reminderEditedManually) {
      const name = els.reminderNameInput.value.trim();
      const amount = clampNumber(els.reminderAmountInput.value, MAX_MONEY);
      els.reminderText.value =
        !name && amount <= 0
          ? ""
          : parser.buildReminderText(name, amount, state.lang);
    }
    syncReminderActions();
    renderTrace();
  }

  function updateStepperStatus() {
    if (!els.stepperStatus1) return;
    const rawText = els.orderInput.value.trim();
    els.stepperStatus1.textContent = isListening
      ? "Listening"
      : rawText
      ? "Text ready"
      : "Ready";
    const billCount = state.billItems.length;
    els.stepperStatus2.textContent =
      billCount === 0
        ? "0 items"
        : `${billCount} · ₹${parser.formatRupees(getBillTotal())}`;
    const groups = getPendingGroups();
    els.stepperStatus3.textContent =
      groups.length === 0
        ? "All clear"
        : `${groups.length} pending`;
    els.stepperStatus4.textContent = els.reminderText.value.trim()
      ? "Draft ready"
      : "Standby";
  }

  function setActiveStepper(stepNum, shouldScroll) {
    const num = Math.max(1, Math.min(4, Number(stepNum) || 1));
    state.activeStepperStep = num;
    els.stepperBtns.forEach((btn) => {
      const active = Number(btn.dataset.step) === num;
      btn.classList.toggle("active", active);
      if (active) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }
      if (active && shouldScroll) {
        const target = document.getElementById(btn.dataset.target);
        if (target) scrollIntoViewRespectingMotion(target, "start");
      }
    });
  }

  function splitTraceSegments(text) {
    return String(text || "")
      .split(/\s*(?:[,;\n\r+]+|\band\s+then\b|\band\b|\baur\b|\bplus\b|\bmatrum\b|\bapram\b|\bappuram\b)\s*/i)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
  }

  function getTraceData() {
    const typed = els.orderInput.value.trim();
    const isLiveInput = typed.length > 0;
    const rawText = isLiveInput ? typed : SAMPLES[state.lang];
    const { result, latencyMs } = measureParse(rawText);
    const activeItems =
      state.billItems.length > 0
        ? state.billItems.map((i) => ({
            item: i.item || "Unnamed item",
            quantity: i.quantity,
            unit: i.unit,
            price: i.price,
            lineTotal: parser.computeLineTotal(i.quantity, i.unit, i.price),
          }))
        : result.items;
    const activeTotal =
      state.billItems.length > 0 ? getBillTotal() : result.total;
    const groups = getPendingGroups();
    const reminderPreview =
      els.reminderText.value.trim() ||
      parser.buildReminderText(
        groups.length > 0 ? groups[0].customer : "Karthik",
        groups.length > 0 ? groups[0].total : activeTotal || 250,
        state.lang
      );

    return {
      isLiveInput,
      rawText,
      segments: splitTraceSegments(rawText),
      result,
      latencyMs,
      activeItems,
      activeTotal,
      pendingCount: groups.length,
      reminderPreview,
    };
  }

  function setTraceStep(index) {
    const total = els.traceNodes.length;
    if (total === 0) return;
    const next = Math.max(0, Math.min(total - 1, index));
    state.traceStep = next;
    renderTrace();
  }

  function renderTrace() {
    if (!els.traceStage || els.traceNodes.length === 0) return;
    const step = state.traceStep;
    const data = getTraceData();

    els.traceNodes.forEach((node, idx) => {
      const isActive = idx === step;
      const isDone = idx < step;
      node.classList.toggle("active", isActive);
      node.classList.toggle("done", isDone);
      node.setAttribute("aria-selected", String(isActive));
      node.tabIndex = isActive ? 0 : -1;
    });

    els.traceStage.setAttribute("aria-labelledby", `traceTab${step}`);
    if (els.traceCounter) {
      els.traceCounter.textContent = `STOP ${step + 1} OF ${els.traceNodes.length}`;
    }
    if (els.tracePrevBtn) els.tracePrevBtn.disabled = step === 0;
    if (els.traceNextBtn) els.traceNextBtn.disabled = step === els.traceNodes.length - 1;
    const meta = TRACE_STEP_META[step] || TRACE_STEP_META[0];
    if (els.traceJumpBtn) {
      els.traceJumpBtn.textContent = meta.jumpLabel;
      els.traceJumpBtn.dataset.target = meta.target;
    }

    if (els.traceSourceBadge) {
      els.traceSourceBadge.textContent = data.isLiveInput
        ? "YOUR LIVE INPUT"
        : `${state.lang.toUpperCase()} SAMPLE`;
      els.traceSourceBadge.className = data.isLiveInput
        ? "pill-chip pill-yellow"
        : "pill-chip pill-mint";
    }
    if (els.traceLatencyChip) {
      els.traceLatencyChip.textContent = `PARSED IN ${formatLatency(data.latencyMs)}`;
    }

    if (step === 0) {
      els.traceStageTitle.textContent = "01 · Raw shop utterance enters Bolbill";
      els.traceStageCaption.textContent = data.isLiveInput
        ? "This is your live text from Step 01. Bolbill keeps Tanglish and Hinglish words intact — no translation API needed."
        : "No text typed yet, so we're tracing the active language sample. Edit Step 01 or tap Try sample bill to trace your own order.";
      els.traceStageVisual.innerHTML = `<div class="trace-quote">${escapeHtml(
        data.rawText
      )}</div>`;
    } else if (step === 1) {
      const segs = data.segments;
      els.traceStageTitle.textContent = `02 · Split into ${segs.length} item segment${
        segs.length === 1 ? "" : "s"
      }`;
      els.traceStageCaption.textContent =
        "Bolbill splits cleanly on commas, +, /-, and spoken connectors (and, aur, apram) while protecting Indian comma prices like ₹1,200.";
      els.traceStageVisual.innerHTML =
        segs.length > 0
          ? segs
              .map(
                (seg, idx) =>
                  `<span class="trace-token"><span class="trace-token-idx">${
                    idx + 1
                  }</span>${escapeHtml(seg)}</span>`
              )
              .join("")
          : `<div class="trace-quote">Type an order in Step 01 to inspect segments.</div>`;
    } else if (step === 2) {
      const items = data.activeItems;
      els.traceStageTitle.textContent = "03 · Word numbers, units & per-kg/L math";
      els.traceStageCaption.textContent =
        "Tanglish/Hinglish fractions (arai, dedh, dhai, 1 1/2) resolve deterministically. Grams and ml automatically divide by 1,000 against per-kg/L rates.";
      const cards = items
        .slice(0, 6)
        .map((it) => {
          const isScaled = it.unit === "g" || it.unit === "ml";
          const formula = isScaled
            ? `(${it.quantity}/1000) × ₹${parser.formatRupees(it.price)}`
            : `${it.quantity} ${it.unit} × ₹${parser.formatRupees(it.price)}`;
          return `
            <div class="trace-formula-card">
              <div>
                <strong>${escapeHtml(it.item)}</strong>
                <small>${escapeHtml(formula)}</small>
              </div>
              <span class="trace-formula-total money-figure">₹${parser.formatRupees(
                it.lineTotal
              )}</span>
            </div>
          `;
        })
        .join("");
      const unparsedNote =
        data.result.unparsed.length > 0
          ? `<span class="trace-token trace-token-warn">Needs check: ${escapeHtml(
              data.result.unparsed.join(", ")
            )}</span>`
          : "";
      els.traceStageVisual.innerHTML =
        items.length > 0
          ? `<div class="trace-formula-grid">${cards}</div>${unparsedNote}`
          : `<div class="trace-quote">No priced items matched yet — try "2 kg arisi @60, 500g paruppu 120".</div>`;
    } else if (step === 3) {
      const items = data.activeItems;
      els.traceStageTitle.textContent = "04 · Editable receipt & live Grand Total";
      els.traceStageCaption.textContent =
        state.billItems.length > 0
          ? "Live from your Step 02 bill list. Change any quantity, unit, or rate and totals recompute instantly."
          : "Here's the receipt total produced from this parse. Tap Try sample bill to edit these lines in Step 02.";
      const linePills = items
        .slice(0, 6)
        .map(
          (it) =>
            `<span class="trace-token">${escapeHtml(it.item)} · ₹${parser.formatRupees(
              it.lineTotal
            )}</span>`
        )
        .join("");
      els.traceStageVisual.innerHTML = `
        <div class="trace-receipt-summary">
          <div>
            <span class="proof-key">${items.length} ITEM${
        items.length === 1 ? "" : "S"
      } · ${state.isSample ? "UNSAVED SAMPLE" : state.billItems.length > 0 ? "LIVE BILL" : "TRACE PREVIEW"}</span>
            <strong class="money-figure">₹${parser.formatRupees(
              data.activeTotal
            )}</strong>
          </div>
          <span class="pill-chip pill-mint">ZERO ROUNDING DRIFT</span>
        </div>
        ${linePills}
      `;
    } else {
      els.traceStageTitle.textContent = "05 · Save to udhaar & send polite reminder";
      els.traceStageCaption.textContent =
        data.pendingCount > 0
          ? `Showing your live saved reminder (${data.pendingCount} pending customer${
              data.pendingCount === 1 ? "" : "s"
            }). Share via WhatsApp, voice read-aloud, or copy.`
          : "Once saved under a customer name in Step 03, Bolbill persists it in localStorage and builds a respectful Tanglish/Hinglish message automatically.";
      els.traceStageVisual.innerHTML = `
        <div class="trace-quote">${escapeHtml(data.reminderPreview)}</div>
        <span class="pill-chip pill-coral">WHATSAPP · VOICE · SHARE · COPY</span>
      `;
    }
  }

  function handleDecisionPath(path) {
    if (path === "cash") {
      setActiveStepper(1, false);
      const target =
        state.billItems.length > 0
          ? document.getElementById("savePaidBtn")
          : els.orderInput;
      const section =
        state.billItems.length > 0
          ? els.billSection
          : document.getElementById("step1Section");
      if (section) scrollIntoViewRespectingMotion(section, "start");
      if (target) target.focus({ preventScroll: true });
    } else if (path === "udhaar") {
      setActiveStepper(3, false);
      const section = document.getElementById("udhaarSection");
      if (section) scrollIntoViewRespectingMotion(section, "start");
      els.customerNameInput.focus({ preventScroll: true });
    } else if (path === "reminder") {
      setActiveStepper(4, false);
      const section = document.getElementById("reminderSection");
      if (section) scrollIntoViewRespectingMotion(section, "start");
      els.reminderText.focus({ preventScroll: true });
    }
  }

  // Speech recognition (browser built-in)
  function initSpeechRecognition() {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
      els.speakBtn.disabled = true;
      els.speakBtnLabel.textContent = "Voice unavailable here";
      els.voiceStatus.className = "voice-status warn";
      els.voiceStatus.textContent =
        "This browser has no built-in voice input. Type items below or tap an example chip.";
      updateEngineProof({
        provider: "Local browser · 0 keys",
        engine: "BolbillParser v1.0",
        status: "Typing ready (no speech API)",
        tone: "warn",
      });
      updateVoiceCapabilityProof();
      return;
    }

    recognition = new SpeechRec();
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      isListening = true;
      const locale = state.lang === "hinglish" ? "hi-IN" : "ta-IN";
      updateEngineProof({
        provider: "Web Speech API",
        engine: `Browser STT (${locale})`,
        status: "Listening…",
        tone: "ok",
      });
      els.speakBtn.classList.add("listening");
      els.speakBtn.setAttribute("aria-pressed", "true");
      els.speakBtnLabel.textContent = "Listening... tap to stop";
      els.voiceStatus.className = "voice-status active";
      els.voiceStatus.textContent =
        state.lang === "hinglish"
          ? "Speak Hinglish items now, like: do kilo chawal 60 rupaye"
          : "Speak Tanglish items now, like: 2 kilo arisi @60";
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      els.orderInput.value = transcript.trim();
    };

    recognition.onerror = (event) => {
      const safeReason =
        event && Object.prototype.hasOwnProperty.call(SPEECH_ERROR_LABELS, event.error)
          ? SPEECH_ERROR_LABELS[event.error]
          : "stopped";
      els.voiceStatus.className = "voice-status warn";
      updateEngineProof({
        provider: "Local browser · 0 keys",
        engine: "BolbillParser v1.0",
        status: `Voice fallback (${safeReason})`,
        tone: "warn",
      });
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        els.voiceStatus.textContent =
          "Mic permission was blocked. Allow mic access or type items below.";
      } else if (event.error === "no-speech") {
        els.voiceStatus.textContent =
          "Did not hear speech. Try again or type items below.";
      } else {
        els.voiceStatus.textContent =
          "Voice stopped. Try again or type items below.";
      }
    };

    recognition.onend = () => {
      isListening = false;
      els.speakBtn.classList.remove("listening");
      els.speakBtn.setAttribute("aria-pressed", "false");
      els.speakBtnLabel.textContent = "Tap and speak items";
      if (els.voiceStatus.classList.contains("active")) {
        els.voiceStatus.className = "voice-status";
        els.voiceStatus.textContent = els.orderInput.value.trim()
          ? "Heard your words. Making the bill now."
          : "";
      }
      if (els.orderInput.value.trim()) {
        parseInputIntoBill(false, false);
      }
    };
  }

  function toggleListening() {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
      return;
    }
    recognition.lang = state.lang === "hinglish" ? "hi-IN" : "ta-IN";
    try {
      recognition.start();
    } catch {
      els.voiceStatus.className = "voice-status warn";
      els.voiceStatus.textContent =
        "Could not start mic. Try again or type items below.";
    }
  }

  // Speech synthesis (browser built-in)
  function speakReminder() {
    const text = els.reminderText.value.trim();
    if (!text) {
      showToast("Reminder text is empty.");
      return;
    }

    if (!("speechSynthesis" in window)) {
      els.ttsStatus.className = "voice-status warn";
      els.ttsStatus.textContent =
        "This browser cannot read text aloud. Use Share or Copy text instead.";
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredLangs =
      state.lang === "hinglish"
        ? ["hi-IN", "en-IN", "hi", "en"]
        : ["ta-IN", "en-IN", "ta", "en"];

    let chosenVoice = null;
    for (const code of preferredLangs) {
      chosenVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(code.toLowerCase())
      );
      if (chosenVoice) break;
    }

    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = state.lang === "hinglish" ? "hi-IN" : "ta-IN";
    }

    utterance.rate = 0.94;
    utterance.onstart = () => {
      els.stopSpeakBtn.hidden = false;
      els.ttsStatus.className = "voice-status active";
      els.ttsStatus.textContent = chosenVoice
        ? `Speaking reminder with ${chosenVoice.name}...`
        : "Speaking reminder...";
    };
    utterance.onend = () => {
      els.stopSpeakBtn.hidden = true;
      els.ttsStatus.className = "voice-status";
      els.ttsStatus.textContent = "";
    };
    utterance.onerror = () => {
      els.stopSpeakBtn.hidden = true;
      els.ttsStatus.className = "voice-status warn";
      els.ttsStatus.textContent =
        "Could not speak in this browser. Use Share or Copy text instead.";
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    els.stopSpeakBtn.hidden = true;
    els.ttsStatus.className = "voice-status";
    els.ttsStatus.textContent = "";
  }

  async function writeTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }
    els.reminderText.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    }
  }

  async function copyReminder() {
    const text = els.reminderText.value.trim();
    if (!text) return;
    const copied = await writeTextToClipboard(text);
    showToast(copied ? "Reminder copied." : "Select the message and copy it.");
  }

  async function shareReminder() {
    const text = els.reminderText.value.trim();
    if (!text) return;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Bolbill payment reminder",
          text,
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") {
          return;
        }
        // Fall through to clipboard copy fallback
      }
    }

    const copied = await writeTextToClipboard(text);
    showToast(
      copied
        ? "Share not available here. Reminder copied instead."
        : "Share not available here. Copy the message above."
    );
  }

  function refreshRowDisplay(rowEl, row) {
    const rateLabel = parser.getRateLabel(row.unit);
    const rateLabelEl = rowEl.querySelector("[data-role='rate-label']");
    if (rateLabelEl) {
      rateLabelEl.textContent = rateLabel;
    }
    const removeBtn = rowEl.querySelector("[data-action='remove']");
    if (removeBtn) {
      const idx = state.billItems.indexOf(row);
      removeBtn.setAttribute(
        "aria-label",
        `Remove ${row.item.trim() || `item ${idx >= 0 ? idx + 1 : ""}`.trim()}`
      );
    }
    const lineTotalEl = rowEl.querySelector(".bill-line-total");
    if (lineTotalEl) {
      lineTotalEl.textContent = `₹${parser.formatRupees(
        parser.computeLineTotal(row.quantity, row.unit, row.price)
      )}`;
    }
    updateBillTotalsOnly();
    renderTrace();
  }

  // Event listeners
  els.toastActionBtn.addEventListener("click", () => {
    const fn = toastActionHandler;
    hideToast();
    if (fn) fn();
  });

  els.langBtns.forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  els.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setParseMode(btn.dataset.mode));
  });

  if (els.byoApiKeyInput) {
    els.byoApiKeyInput.addEventListener("input", () => {
      state.byoApiKey = els.byoApiKeyInput.value.trim();
      if (state.parseMode === "live") setParseMode("live");
    });
  }

  if (els.clearByoKeyBtn) {
    els.clearByoKeyBtn.addEventListener("click", () => {
      state.byoApiKey = "";
      if (els.byoApiKeyInput) els.byoApiKeyInput.value = "";
      setParseMode(state.parseMode);
      showToast("API key cleared from memory.");
    });
  }

  els.exampleChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const lang = chip.dataset.lang || "tanglish";
      const example = chip.dataset.example || "";
      setLanguage(lang, { keepManualReminder: true });
      els.orderInput.value = example;
      parseInputIntoBill(false, true);
    });
  });

  els.sampleBtn.addEventListener("click", loadSampleBill);
  els.speakBtn.addEventListener("click", toggleListening);
  els.parseBtn.addEventListener("click", () => parseInputIntoBill(false, true));
  els.clearInputBtn.addEventListener("click", () => {
    els.orderInput.value = "";
    clearParsePreview();
    els.unparsedBox.hidden = true;
    els.unparsedBox.textContent = "";
    els.orderInput.focus();
  });

  els.orderInput.addEventListener("input", () => {
    scheduleParsePreview();
    renderTrace();
    updateStepperStatus();
  });

  els.orderInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      parseInputIntoBill(false, true);
    }
  });

  els.addLineBtn.addEventListener("click", addManualLine);
  els.removeSampleBtn.addEventListener("click", () => {
    clearBill();
    els.orderInput.value = "";
    showToast("Sample bill cleared.");
  });
  els.clearBillBtn.addEventListener("click", clearBill);
  els.savePaidBtn.addEventListener("click", savePaidBill);

  els.billList.addEventListener("input", (event) => {
    const target = event.target;
    const rowEl = target.closest(".bill-row");
    if (!rowEl) return;
    const row = state.billItems.find((item) => item.id === rowEl.dataset.id);
    if (!row) return;

    const field = target.dataset.field;
    if (field === "item") {
      row.item = String(target.value || "").slice(0, 120);
    } else if (field === "quantity") {
      row.quantity = clampNumber(parseFloat(target.value), 100000);
    } else if (field === "price") {
      row.price = clampNumber(parseFloat(target.value), MAX_MONEY);
    } else if (field === "unit" && UNITS.includes(target.value)) {
      row.unit = target.value;
    }

    refreshRowDisplay(rowEl, row);
    renderTrace();
  });

  els.billList.addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.field !== "unit") return;
    const rowEl = target.closest(".bill-row");
    if (!rowEl) return;
    const row = state.billItems.find((item) => item.id === rowEl.dataset.id);
    if (!row || !UNITS.includes(target.value)) return;
    row.unit = target.value;
    refreshRowDisplay(rowEl, row);
    renderTrace();
  });

  els.billList.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action='remove']");
    if (!btn) return;
    const rowEl = btn.closest(".bill-row");
    if (!rowEl) return;
    const removedIdx = state.billItems.findIndex((item) => item.id === rowEl.dataset.id);
    state.billItems = state.billItems.filter((item) => item.id !== rowEl.dataset.id);
    if (state.billItems.length === 0) {
      state.isSample = false;
    }
    renderBill();
    const rows = Array.from(els.billList.querySelectorAll(".bill-row"));
    if (rows.length > 0) {
      const nextRow = rows[Math.min(Math.max(0, removedIdx), rows.length - 1)];
      const nextRemove = nextRow.querySelector("[data-action='remove']");
      if (nextRemove) nextRemove.focus();
    } else {
      els.addLineBtn.focus();
    }
  });

  els.saveUdhaarBtn.addEventListener("click", saveUdhaar);

  els.customerList.addEventListener("click", (event) => {
    const card = event.target.closest(".customer-card");
    if (!card) return;
    const cards = Array.from(els.customerList.querySelectorAll(".customer-card"));
    const cardIndex = cards.indexOf(card);
    const key = card.dataset.customerKey;
    if (event.target.closest("[data-action='paid']")) {
      markCustomerPaid(key, cardIndex);
    } else if (event.target.closest("[data-action='remind']")) {
      const nameEl = card.querySelector(".customer-name");
      selectReminderCustomer(nameEl ? nameEl.textContent : "");
      scrollIntoViewRespectingMotion(els.reminderText, "center");
      els.reminderText.focus({ preventScroll: true });
    }
  });

  els.reminderCustomerSelect.addEventListener("change", () => {
    const key = els.reminderCustomerSelect.value;
    if (!key) {
      els.reminderNameInput.value = "";
      els.reminderAmountInput.value = "";
      state.reminderEditedManually = false;
      updateReminderPreview();
      return;
    }
    const match = getPendingGroups().find((g) => g.key === key);
    if (!match) return;
    els.reminderNameInput.value = match.customer;
    els.reminderAmountInput.value = String(match.total);
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderNameInput.addEventListener("input", () => {
    els.reminderCustomerSelect.value = "";
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderAmountInput.addEventListener("input", () => {
    els.reminderCustomerSelect.value = "";
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderText.addEventListener("input", () => {
    state.reminderEditedManually = true;
    syncReminderActions();
  });

  if (els.whatsappReminderLink) {
    els.whatsappReminderLink.addEventListener("click", (event) => {
      if (!els.reminderText.value.trim()) {
        event.preventDefault();
        showToast("Build a reminder message first.");
      }
    });
  }

  els.speakReminderBtn.addEventListener("click", speakReminder);
  els.stopSpeakBtn.addEventListener("click", stopSpeaking);
  els.shareReminderBtn.addEventListener("click", shareReminder);
  els.copyReminderBtn.addEventListener("click", copyReminder);

  els.stepperBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveStepper(Number(btn.dataset.step), true);
    });
  });

  els.traceNodes.forEach((node, idx) => {
    node.addEventListener("click", () => setTraceStep(idx));
    node.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextIdx = (idx + 1) % els.traceNodes.length;
        setTraceStep(nextIdx);
        els.traceNodes[nextIdx].focus();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prevIdx = (idx - 1 + els.traceNodes.length) % els.traceNodes.length;
        setTraceStep(prevIdx);
        els.traceNodes[prevIdx].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        setTraceStep(0);
        els.traceNodes[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        const lastIdx = els.traceNodes.length - 1;
        setTraceStep(lastIdx);
        els.traceNodes[lastIdx].focus();
      }
    });
  });

  if (els.tracePrevBtn) {
    els.tracePrevBtn.addEventListener("click", () => setTraceStep(state.traceStep - 1));
  }
  if (els.traceNextBtn) {
    els.traceNextBtn.addEventListener("click", () => setTraceStep(state.traceStep + 1));
  }
  if (els.traceJumpBtn) {
    els.traceJumpBtn.addEventListener("click", () => {
      const targetId = els.traceJumpBtn.dataset.target || "step1Section";
      const target = document.getElementById(targetId);
      if (target) scrollIntoViewRespectingMotion(target, "start");
    });
  }

  els.decisionBtns.forEach((btn) => {
    btn.addEventListener("click", () => handleDecisionPath(btn.dataset.path));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (isListening && recognition) {
      recognition.stop();
    }
    if (!els.stopSpeakBtn.hidden) {
      stopSpeaking();
    }
  });

  // Initial render
  initSpeechRecognition();
  updateVoiceCapabilityProof();
  renderBill();
  renderUdhaar();
  const initialGroups = getPendingGroups();
  if (initialGroups.length > 0) {
    selectReminderCustomer(initialGroups[0].customer);
  } else {
    updateReminderPreview();
  }
  updateStepperStatus();
  renderTrace();
})();
