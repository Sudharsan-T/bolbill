(function () {
  "use strict";

  const STORAGE_KEY = "bolbill_udhaar_v1";
  const SAMPLES = {
    tanglish: "2 kilo arisi 60 rupees, 1 litre paal 30, arai kilo paruppu 120",
    hinglish: "do kilo chawal 60 rupaye, ek litre doodh 30, aadha kilo daal 120",
  };
  const PLACEHOLDERS = {
    tanglish: "Example: 2 kilo arisi 60 rupees, 1 litre paal 30",
    hinglish: "Example: do kilo chawal 60 rupaye, ek litre doodh 30",
  };
  const UNITS = ["kg", "g", "L", "ml", "packet", "piece", "dozen", "bottle", "bag", "box", "bundle"];

  const parser = window.BolbillParser;
  if (!parser) {
    throw new Error("BolbillParser failed to load");
  }

  let state = {
    lang: "tanglish",
    billItems: [],
    isSample: false,
    udhaarEntries: loadUdhaar(),
    reminderEditedManually: false,
    nextId: 1,
  };

  let recognition = null;
  let isListening = false;
  let toastTimer = null;

  const els = {
    langBtns: Array.from(document.querySelectorAll(".lang-btn")),
    sampleBtn: document.getElementById("sampleBtn"),
    speakBtn: document.getElementById("speakBtn"),
    speakBtnLabel: document.getElementById("speakBtnLabel"),
    voiceStatus: document.getElementById("voiceStatus"),
    orderInput: document.getElementById("orderInput"),
    parseBtn: document.getElementById("parseBtn"),
    clearInputBtn: document.getElementById("clearInputBtn"),
    unparsedBox: document.getElementById("unparsedBox"),
    addLineBtn: document.getElementById("addLineBtn"),
    sampleBanner: document.getElementById("sampleBanner"),
    removeSampleBtn: document.getElementById("removeSampleBtn"),
    billEmpty: document.getElementById("billEmpty"),
    billList: document.getElementById("billList"),
    grandTotal: document.getElementById("grandTotal"),
    clearBillBtn: document.getElementById("clearBillBtn"),
    totalPending: document.getElementById("totalPending"),
    customerNameInput: document.getElementById("customerNameInput"),
    customerSuggestions: document.getElementById("customerSuggestions"),
    saveUdhaarBtn: document.getElementById("saveUdhaarBtn"),
    udhaarEmpty: document.getElementById("udhaarEmpty"),
    customerList: document.getElementById("customerList"),
    reminderCustomerSelect: document.getElementById("reminderCustomerSelect"),
    reminderNameInput: document.getElementById("reminderNameInput"),
    reminderAmountInput: document.getElementById("reminderAmountInput"),
    reminderText: document.getElementById("reminderText"),
    speakReminderBtn: document.getElementById("speakReminderBtn"),
    stopSpeakBtn: document.getElementById("stopSpeakBtn"),
    copyReminderBtn: document.getElementById("copyReminderBtn"),
    ttsStatus: document.getElementById("ttsStatus"),
    toast: document.getElementById("toast"),
  };

  function makeId() {
    state.nextId += 1;
    return `item-${Date.now()}-${state.nextId}`;
  }

  function loadUdhaar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveUdhaarToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.udhaarEntries));
    } catch {
      showToast("Could not save to browser storage.");
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2600);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function setLanguage(lang) {
    state.lang = lang === "hinglish" ? "hinglish" : "tanglish";
    els.langBtns.forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    els.orderInput.placeholder = PLACEHOLDERS[state.lang];
    state.reminderEditedManually = false;
    updateReminderPreview();
  }

  function getBillTotal() {
    return parser.roundMoney(
      state.billItems.reduce((sum, item) => sum + item.quantity * item.price, 0)
    );
  }

  function getPendingGroups() {
    const groups = new Map();
    for (const entry of state.udhaarEntries) {
      if (entry.paid) continue;
      const key = entry.customer.trim().toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          customer: entry.customer.trim(),
          total: 0,
          latestDate: entry.createdAt,
          entries: [],
        });
      }
      const group = groups.get(key);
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

  function parseInputIntoBill(isSampleLoad) {
    const text = els.orderInput.value.trim();
    if (!text) {
      showToast("Speak or type an item first.");
      els.orderInput.focus();
      return;
    }

    const result = parser.parseBillText(text);
    if (result.items.length === 0) {
      els.unparsedBox.hidden = false;
      els.unparsedBox.textContent =
        "Could not read an item and rate yet. Try something like: 2 kilo arisi 60 rupees";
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

    if (result.unparsed.length > 0) {
      els.unparsedBox.hidden = false;
      els.unparsedBox.textContent = `Check these words by hand: ${result.unparsed.join(", ")}`;
    } else {
      els.unparsedBox.hidden = true;
      els.unparsedBox.textContent = "";
    }

    renderBill();
    showToast(
      isSampleLoad
        ? "Sample bill ready. Not saved to udhaar."
        : `Bill ready with ${result.items.length} item${result.items.length === 1 ? "" : "s"}.`
    );
  }

  function loadSampleBill() {
    els.orderInput.value = SAMPLES[state.lang];
    parseInputIntoBill(true);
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
    const lastInput = els.billList.querySelector(".bill-row:last-child .bill-item-name");
    if (lastInput) lastInput.focus();
  }

  function renderBill() {
    const hasItems = state.billItems.length > 0;
    els.billEmpty.hidden = hasItems;
    els.billList.hidden = !hasItems;
    els.clearBillBtn.hidden = !hasItems;
    els.sampleBanner.hidden = !state.isSample;

    els.billList.innerHTML = "";
    for (const row of state.billItems) {
      const lineTotal = parser.roundMoney(row.quantity * row.price);
      const unitOptions = UNITS.includes(row.unit)
        ? UNITS
        : [row.unit, ...UNITS];

      const el = document.createElement("div");
      el.className = "bill-row";
      el.dataset.id = row.id;
      el.innerHTML = `
        <div class="bill-row-top">
          <input
            type="text"
            class="bill-item-name"
            data-field="item"
            value="${escapeHtml(row.item)}"
            placeholder="Item name"
            aria-label="Item name"
          >
          <button type="button" class="btn btn-danger-soft btn-sm" data-action="remove" aria-label="Remove item">Remove</button>
        </div>
        <div class="bill-controls">
          <div class="mini-field">
            <label>Quantity</label>
            <input type="number" min="0" step="any" data-field="quantity" value="${escapeHtml(row.quantity)}" aria-label="Quantity">
          </div>
          <div class="mini-field">
            <label>Unit</label>
            <select data-field="unit" aria-label="Unit">
              ${unitOptions
                .map(
                  (u) =>
                    `<option value="${escapeHtml(u)}"${u === row.unit ? " selected" : ""}>${escapeHtml(u)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="mini-field">
            <label>Rate (₹)</label>
            <input type="number" min="0" step="any" data-field="price" value="${escapeHtml(row.price)}" aria-label="Rate in rupees">
          </div>
          <div class="bill-line-total-box">
            <div class="bill-line-total-label">Line total</div>
            <div class="bill-line-total">₹${parser.formatRupees(lineTotal)}</div>
          </div>
        </div>
      `;
      els.billList.appendChild(el);
    }

    els.grandTotal.textContent = `₹${parser.formatRupees(getBillTotal())}`;
  }

  function saveUdhaar() {
    const customer = els.customerNameInput.value.trim();
    const validItems = state.billItems.filter(
      (item) => item.item.trim() && item.quantity > 0 && item.price >= 0
    );
    const total = parser.roundMoney(
      validItems.reduce((sum, item) => sum + item.quantity * item.price, 0)
    );

    if (state.billItems.length === 0 || total <= 0) {
      showToast("Add bill items with a price before saving udhaar.");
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
      itemsSummary: validItems
        .map((i) => `${i.quantity} ${i.unit} ${i.item}`)
        .join(", "),
    };

    state.udhaarEntries.unshift(entry);
    saveUdhaarToStorage();

    // Reset draft bill for next customer
    state.billItems = [];
    state.isSample = false;
    els.orderInput.value = "";
    els.unparsedBox.hidden = true;
    els.customerNameInput.value = "";
    renderBill();
    renderUdhaar();

    // Pre-fill reminder for the customer just saved
    selectReminderCustomer(customer);
    showToast(`Saved ₹${parser.formatRupees(total)} udhaar for ${customer}.`);
  }

  function markCustomerPaid(customerKey) {
    let changed = 0;
    let name = "";
    for (const entry of state.udhaarEntries) {
      if (!entry.paid && entry.customer.trim().toLowerCase() === customerKey) {
        entry.paid = true;
        entry.paidAt = new Date().toISOString();
        changed += 1;
        name = entry.customer;
      }
    }
    if (changed === 0) return;

    saveUdhaarToStorage();
    renderUdhaar();

    if (els.reminderNameInput.value.trim().toLowerCase() === customerKey) {
      els.reminderNameInput.value = "";
      els.reminderAmountInput.value = "";
      state.reminderEditedManually = false;
      updateReminderPreview();
    }

    showToast(`Marked ${name} as paid.`);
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
    const groups = getPendingGroups();
    const totalPending = parser.roundMoney(
      groups.reduce((sum, g) => sum + g.total, 0)
    );
    els.totalPending.textContent = `₹${parser.formatRupees(totalPending)}`;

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

    // List cards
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
            <p class="customer-meta">Latest: ${escapeHtml(formatDateShort(g.latestDate))} · ${billsLabel}</p>
          </div>
          <div class="customer-amount">₹${parser.formatRupees(g.total)}</div>
        </div>
        <div class="customer-details">
          ${g.entries
            .map(
              (entry) => `
                <div class="customer-entry">
                  <span>${escapeHtml(formatDateShort(entry.createdAt))} · ${escapeHtml(entry.itemsSummary || "Bill")}</span>
                  <strong>₹${parser.formatRupees(entry.amount)}</strong>
                </div>
              `
            )
            .join("")}
        </div>
        <div class="customer-actions">
          <button type="button" class="btn btn-soft btn-sm" data-action="remind">Write reminder</button>
          <button type="button" class="btn btn-green btn-sm" data-action="paid">Mark paid</button>
        </div>
      `;
      els.customerList.appendChild(card);
    }
  }

  function updateReminderPreview() {
    if (state.reminderEditedManually) return;
    const name = els.reminderNameInput.value.trim();
    const amount = Number(els.reminderAmountInput.value) || 0;
    els.reminderText.value = parser.buildReminderText(name, amount, state.lang);
  }

  // Speech recognition (browser built-in)
  function initSpeechRecognition() {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
      els.speakBtn.disabled = true;
      els.speakBtnLabel.textContent = "Voice not available here";
      els.voiceStatus.className = "voice-status warn";
      els.voiceStatus.textContent =
        "This browser does not support voice input. Typing below always works.";
      return;
    }

    recognition = new SpeechRec();
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      isListening = true;
      els.speakBtn.classList.add("listening");
      els.speakBtnLabel.textContent = "Listening... tap to stop";
      els.voiceStatus.className = "voice-status active";
      els.voiceStatus.textContent =
        state.lang === "hinglish"
          ? "Speak Hinglish items now, like: do kilo chawal 60 rupaye"
          : "Speak Tanglish items now, like: 2 kilo arisi 60 rupees";
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      els.orderInput.value = transcript.trim();
    };

    recognition.onerror = (event) => {
      els.voiceStatus.className = "voice-status warn";
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        els.voiceStatus.textContent =
          "Mic permission was blocked. Allow microphone access or type items below.";
      } else if (event.error === "no-speech") {
        els.voiceStatus.textContent = "Did not hear speech. Try again or type below.";
      } else {
        els.voiceStatus.textContent = "Voice stopped. You can try again or type below.";
      }
    };

    recognition.onend = () => {
      isListening = false;
      els.speakBtn.classList.remove("listening");
      els.speakBtnLabel.textContent = "Tap and speak items";
      if (els.voiceStatus.classList.contains("active")) {
        els.voiceStatus.className = "voice-status";
        els.voiceStatus.textContent = els.orderInput.value.trim()
          ? "Heard your words. Making the bill now."
          : "";
      }
      if (els.orderInput.value.trim()) {
        parseInputIntoBill(false);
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
      els.voiceStatus.textContent = "Could not start mic. Please try again or type below.";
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
        "This browser cannot read text aloud. Use Copy text instead.";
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
      els.ttsStatus.textContent = "Could not speak in this browser. Use Copy text instead.";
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

  async function copyReminder() {
    const text = els.reminderText.value.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Reminder copied.");
    } catch {
      els.reminderText.select();
      document.execCommand("copy");
      showToast("Reminder copied.");
    }
  }

  // Event listeners
  els.langBtns.forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  els.sampleBtn.addEventListener("click", loadSampleBill);
  els.speakBtn.addEventListener("click", toggleListening);
  els.parseBtn.addEventListener("click", () => parseInputIntoBill(false));
  els.clearInputBtn.addEventListener("click", () => {
    els.orderInput.value = "";
    els.unparsedBox.hidden = true;
    els.orderInput.focus();
  });

  els.orderInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      parseInputIntoBill(false);
    }
  });

  els.addLineBtn.addEventListener("click", addManualLine);
  els.removeSampleBtn.addEventListener("click", () => {
    clearBill();
    els.orderInput.value = "";
    showToast("Sample bill removed.");
  });
  els.clearBillBtn.addEventListener("click", clearBill);

  els.billList.addEventListener("input", (event) => {
    const target = event.target;
    const rowEl = target.closest(".bill-row");
    if (!rowEl) return;
    const id = rowEl.dataset.id;
    const row = state.billItems.find((item) => item.id === id);
    if (!row) return;

    const field = target.dataset.field;
    if (field === "item") {
      row.item = target.value;
    } else if (field === "quantity") {
      row.quantity = Math.max(0, parseFloat(target.value) || 0);
    } else if (field === "price") {
      row.price = Math.max(0, parseFloat(target.value) || 0);
    } else if (field === "unit") {
      row.unit = target.value;
    }

    const lineTotalEl = rowEl.querySelector(".bill-line-total");
    if (lineTotalEl) {
      lineTotalEl.textContent = `₹${parser.formatRupees(row.quantity * row.price)}`;
    }
    els.grandTotal.textContent = `₹${parser.formatRupees(getBillTotal())}`;
  });

  els.billList.addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.field !== "unit") return;
    const rowEl = target.closest(".bill-row");
    if (!rowEl) return;
    const row = state.billItems.find((item) => item.id === rowEl.dataset.id);
    if (!row) return;
    row.unit = target.value;
  });

  els.billList.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action='remove']");
    if (!btn) return;
    const rowEl = btn.closest(".bill-row");
    if (!rowEl) return;
    state.billItems = state.billItems.filter((item) => item.id !== rowEl.dataset.id);
    if (state.billItems.length === 0) {
      state.isSample = false;
    }
    renderBill();
  });

  els.saveUdhaarBtn.addEventListener("click", saveUdhaar);

  els.customerList.addEventListener("click", (event) => {
    const card = event.target.closest(".customer-card");
    if (!card) return;
    const key = card.dataset.customerKey;
    if (event.target.closest("[data-action='paid']")) {
      markCustomerPaid(key);
    } else if (event.target.closest("[data-action='remind']")) {
      const nameEl = card.querySelector(".customer-name");
      selectReminderCustomer(nameEl ? nameEl.textContent : "");
      els.reminderText.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  els.reminderCustomerSelect.addEventListener("change", () => {
    const key = els.reminderCustomerSelect.value;
    if (!key) return;
    const match = getPendingGroups().find((g) => g.key === key);
    if (!match) return;
    els.reminderNameInput.value = match.customer;
    els.reminderAmountInput.value = String(match.total);
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderNameInput.addEventListener("input", () => {
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderAmountInput.addEventListener("input", () => {
    state.reminderEditedManually = false;
    updateReminderPreview();
  });

  els.reminderText.addEventListener("input", () => {
    state.reminderEditedManually = true;
  });

  els.speakReminderBtn.addEventListener("click", speakReminder);
  els.stopSpeakBtn.addEventListener("click", stopSpeaking);
  els.copyReminderBtn.addEventListener("click", copyReminder);

  // Initial render
  initSpeechRecognition();
  renderBill();
  renderUdhaar();
  updateReminderPreview();
})();
