<img src="assets/icon.svg" width="64" height="64" alt="Bolbill">

# Bolbill

Voice bills and udhaar for small neighbourhood shops. Speak or type items in Tanglish or Hinglish, check the editable receipt, track today's sales and pending credit, and send a polite reminder by WhatsApp link, voice, share sheet, or copy.

- **Live app:** https://sudharsan-t.github.io/bolbill/
- **Pitch deck:** [docs/bolbill-deck.pdf](docs/bolbill-deck.pdf) ([notes](docs/deck.md))
- **Judge submission copy:** [SUBMISSION.md](SUBMISSION.md)
- **90-second demo script:** [DEMO_SCRIPT.md](DEMO_SCRIPT.md)
- **Rework plan & gap ledger:** [CAPTAIN.md](CAPTAIN.md)

## Judge quickstart (<30 seconds)

No sign-in, no backend, no API key required.

1. Open https://sudharsan-t.github.io/bolbill/ on phone or desktop.
2. Click **Sample bill** — it loads 4 kirana lines (`₹250`, marked **unsaved**) and scrolls straight to the editable receipt.
3. Expand the **Provider / Engine / Latency / Status** bar under Step 01 to inspect the live on-device parse telemetry (e.g. `Local browser · 0 keys`, `BolbillParser v1.0`, measured `ms`, voice API readiness, and explicit cloud-AI/mock status).
4. Change Arisi qty `2 → 3` (`₹250 → ₹310` live), enter `Karthik`, and tap **Save udhaar**. Watch **Today's total** and **Pending udhaar** update immediately and Step 04 pre-fill a polite Tanglish reminder.
5. Refresh the page — `Karthik (₹310)` and the pre-filled reminder persist. Open **Today's bills** to audit every rupee, tap **WhatsApp** / **Speak reminder** / **Share** / **Copy text**, then **Mark paid** (with **Undo** toast).

## What works now

1. **One-tap Sample bill** (explicitly labelled unsaved) + tappable Tanglish and Hinglish example chips.
2. **Browser voice input** (`Web Speech API`, `ta-IN` / `hi-IN`) with graceful typing fallback, debounced live preview, `Ctrl/Cmd+Enter` submit, and `spellcheck="false"` so code-mixed words stay clean.
3. **Tested deterministic parser** (`parser.js`, 18/18 Node tests): English/Tanglish/Hinglish word numbers, fractions (`arai`, `dedh`, `dhai`, `paune`, `saade`, `1 1/2`), units (`kg`, `g`, `L`, `ml`, `packet`, `piece`, `dozen`, `bottle`, `bag`, `box`, `bundle`), `/-` & `+` separators, `2*10` / `2 x 10` multipliers, `rupaiye`/`roobai`/`₹`/`@`/`per kg`/`each` markers, `wala`/`wali`/`wale` fillers, Indian comma-formatted rupees, exact `g`/`ml` per-`kg`/`L` math, plus prototype-key and input-bound hardening.
4. **Live Voice-to-Bill Trace & Engine Proof**: interactive 5-node trace centerpiece (Back/Next, click, arrow keys) showing live parsing from raw speech/text to receipt total and polite reminder, plus the expandable **Provider / Engine / Latency / Status** bar with honest on-device proof.
5. **Cash & udhaar ledger**: **Save paid bill**, **Save udhaar** (validates unnamed priced items), side-by-side **Today's total** and **Pending udhaar** cards, collapsible **Today's bills** audit log, and **Mark paid** with **Undo**.
6. **Polite reminder builder**: auto-selects the latest pending customer on reload, stays clean when empty (no `₹0` prompt), switches Tanglish/Hinglish, and supports **Speak reminder**, **WhatsApp** (`wa.me/?text=...` deep link), **Share**, and **Copy text**.
7. **Responsive neo-brutalist graph-paper UI**: warm cream `#FFFDF5` grid, `2px` ink borders, hard offset shadows, `Space Grotesk` / `DM Sans` / `JetBrains Mono`, WCAG AA+ contrast (`6.7:1+`), strict `<meta>` CSP, checked at `360px`, `390px`, and `1280px` with `0px` horizontal overflow, `>=44px` touch targets, `prefers-reduced-motion`, and zero purple/blue colors.

## Run locally & test

No build step or packages needed.

```bash
python3 -m http.server 4173
node --test tests/parser.test.js
```

## Honest limits & architecture

- **Stack:** Plain HTML, CSS, and JavaScript hosted on GitHub Pages.
- **Voice & parsing:** Parsing is deterministic local JavaScript (`BolbillParser v1.0`). Voice uses browser built-in `SpeechRecognition` / `SpeechSynthesis` where supported; typing always works. No cloud LLM is active or mocked in this build.
- **Storage:** All saved bills and udhaar stay in device-local `localStorage`. Clearing browser data removes them.
