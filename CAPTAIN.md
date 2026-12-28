# CAPTAIN.md — Bolbill Rework Plan

> **Mode:** Single-agent captain mode (`/captain` gstack runner `gstack-skill-load` is not installed in this environment, and this repo has no `.gstack/ship-policy.json` or multi-lane crew). Discipline enforced: plan first → small atomic tasks → acceptance test → commit + push → short evidence → final score delta.
> **Repo:** `Sudharsan-T/bolbill` (this directory only)
> **Live URL:** https://sudharsan-t.github.io/bolbill/ (`200 OK`, GitHub Pages `main` branch, `https_enforced: true`)
> **Deadlines:** Apply by **30 Dec 2026** (deck already submitted: `docs/bolbill-deck.pdf`) · Final **11 Jan 2027**
> **Baseline HEAD:** `b91ab17` (`Audit polish: flat warm-paper palette, >=44px targets, undo & validation`)

---

## 1. Judge Criteria & Weights (AI Build Challenge Rubric)

> Note: Exact organizer PDF rubric is not in the repo; weights below reflect standard Indian AI Build Challenge criteria (problem/impact, working MVP, AI/tech execution & honesty, UX/demo clarity) adapted to Bolbill's submitted deck.

| Criterion | Weight | What a winning entry shows |
|---|---:|---|
| **1. Problem & Real-World Impact** | 25% | Authentic Indian MSME pain (kirana billing + udhaar + awkward reminders), Tanglish/Hinglish code-mixing, measurable counter speed |
| **2. Working MVP & Reliability** | 30% | Zero-setup live URL works in `<30s`, real golden flow end-to-end, accurate math, persistence, graceful errors, zero console errors |
| **3. AI / Technical Execution & Proof** | 25% | Transparent engine/provider/model/latency/status visible in UI, honest about local vs cloud (zero fake AI / zero mock slop / zero secrets), strong parser edge-case handling |
| **4. UX Polish, Demo & Submission** | 20% | Warm-paper cohesive UI (no purple/blue), mobile 360px + desktop 1280px clean, `<30s` judge quickstart, crisp `SUBMISSION.md` & live demo script |

---

## 2. Baseline Tested Gaps (Measured on `b91ab17`)

Verified by running `node --test tests/parser.test.js`, 46-case parser edge probe, `curl` live check, hex color audit, and headless Chromium Playwright audit at `360x740`, `390x844`, and `1280x800`:

| Criterion | Baseline Score | Tested: Works | Tested: Gap / Broken |
|---|---:|---|---|
| **1. Problem & Impact** | 7.0 / 10 | Strong Tanglish/Hinglish problem framing, unit math (`g`/`ml` vs `kg`/`L`), polite reminders, warm cultural tone. | **No WhatsApp deep-link** despite Slide 6 naming it; **no auditable ledger log** to explain where `Today's total` comes from after multiple bills. |
| **2. Working MVP & Reliability** | 6.5 / 10 | 15/15 parser tests pass; live URL returns `200`; Sample bill → edit qty (₹250→₹310) → Save udhaar → Mark paid → Undo → reload persistence all pass with **0 console/page errors**. | **6 real parser bugs** found in edge probe: (1) `"2 kg rice 60/- 1 kg dal 120/-"` swallows 2nd item; (2) `"2 kg rice @ 60 + 1 kg dal @ 120"` swallows 2nd item (`+` not split); (3) `"1 1/2 kg sugar 44"` parses qty `0.5` and item `"1 Sugar"`; (4) `"500 g dal 120 rupees per kg"` leaves `"Kg"` in item name; (5) `"2 kg arisi 60 rupaiye"` leaves `"Rupaiye"` in item name; (6) `"20 rupees wala 3 biscuit"` leaves `"Wala"` in item name; plus `"2*10 biscuit"` fails and `"2 x 10 biscuit"` leaves `"X"`. **Reminder reload bug:** after reload with Karthik (₹310) pending, Step 4 resets to `"Vanakkam Customer ... ₹0"`. |
| **3. AI / Tech Proof & Honesty** | 4.0 / 10 | Zero secrets, honest README/footer, clean local `BolbillParser` + Web Speech API. | **No visible engine/AI proof strip in UI**: judges cannot see `provider`, `engine/model`, `latency (ms)`, `status`, or voice engine readiness live. Easy to dismiss as "just a static form." |
| **4. UX Polish, Demo & Submission** | 6.5 / 10 | Zero purple/blue hexes (all warm paper/green/amber/brick); `0px` horizontal overflow and `0` sub-44px targets at 360px/390px/1280px. | **Red spellcheck squigglies** visible under `arisi`, `paal`, `paruppu` on desktop (`desktop1280-filled.png`). Clicking **Sample bill** on desktop does **not** scroll to `#billSection`, leaving the receipt below the fold. `index.html` `theme-color` (`#F4EFE6`) slightly mismatches `--bg` (`#f3ede2`). **Missing `SUBMISSION.md` and `DEMO_SCRIPT.md`** for the 30 Dec application; README quickstart lacks engine proof & submission links. |

**Weighted Baseline Total:** `0.25(7.0) + 0.30(6.5) + 0.25(4.0) + 0.20(6.5)` = **6.00 / 10**

---

## 3. DO / DO NOT DO / DROP Dead

### DO
- Fix all 6+ real parser defects + add regression tests (zero new deps).
- Add a compact, honest **Engine & Proof Strip** showing real runtime `provider`, `engine/model`, `latency (ms)`, `status`, and browser voice capability (zero fake AI, zero keys, zero secrets).
- Auto-select top pending customer in Step 4 on reload + guard `₹0`/empty reminder + add `WhatsApp` (`wa.me/?text=...`) deep-link (listed in submitted deck Slide 6).
- Disable browser `spellcheck` on Tanglish/Hinglish textareas; scroll `#billSection` into view when clicking **Sample bill** on desktop if out of view; align `theme-color` to `#F3EDE2`.
- Add a compact collapsible **Today's ledger log** (`<details>`) showing paid + udhaar entries so `Today's total` math is 100% transparent, and clearly mark sample bills as unsaved.
- Update `README.md` with `<30s` judge quickstart; create `SUBMISSION.md` (30 Dec copy) and `DEMO_SCRIPT.md` (90s live final walkthrough).
- Re-verify at `360x740`, `390x844`, and `1280x800` in headless Chromium; confirm GitHub Pages deployment serves updated `main`.

### DO NOT DO
- **NO** purple/blue colors anywhere.
- **NO** backend, auth, DB, build step, or paid API keys.
- **NO** mocked/fake LLM responses or exaggerated AI claims.
- **NO** editing `docs/bolbill-deck.pdf` (deck is already submitted).
- **NO** extra features outside the deck + judge proof (no inventory, GST, PDF invoices, charts, or accounts).

### DROP Dead
- Cloud LLM proxy / server-side Whisper / cross-device cloud sync before 30 Dec — requires hosting, keys, quota, and breaks zero-setup GitHub Pages reliability. Keep as an honest roadmap note in `SUBMISSION.md`.

---

## 4. Sponsor / AI Proof Artifact & Demo Moment

- **Proof Artifact (in-app, live, zero secrets):** Warm-paper **Engine & Voice Proof** ledger bar inside Step 1 displaying:
  - `Provider:` `On-device browser (0 API keys)`
  - `Engine:` `BolbillParser v1.0 · rule+lexicon` (and active Web Speech locale `ta-IN` / `hi-IN` or fallback)
  - `Latency:` real `performance.now()` parse duration in `ms` (updates on every parse)
  - `Status:` `Ready` / `Parsed X/Y` / `Partial (check)` / `Sample (unsaved)` / `Voice unavailable — typing ready`
  - Expandable honesty note clarifying no cloud AI is mocked or called; optional cloud ASR/LLM integration is **not active** in this build.
- **30-Second Judge Demo Moment:**
  1. Open live URL → zero setup, warm paper counter ledger, `₹0 / ₹0`.
  2. Tap **Sample bill** → scrolls straight to itemized receipt (`₹250`, 4 items) AND updates live Engine Proof strip (`0.x ms · Parsed 4/4 · Sample (unsaved)`).
  3. Change Arisi qty `2 → 3` (total jumps live `₹250 → ₹310`), type `Karthik`, tap **Save udhaar** → top ledger cards jump live (`₹310 / ₹310`), Step 4 auto-fills polite Tanglish reminder, tap **WhatsApp** / **Speak** / **Copy**.
  4. Reload page → Karthik (`₹310`) AND the pre-filled reminder persist! Tap **Mark paid** → clears to `₹0` with **Undo** toast; expand **Today's bills** to audit the exact `₹310` math.

---

## 5. Ordered Small Tasks & Acceptance Tests

| # | Task | Why (Deadline / Proof / Demo) | Files | Acceptance Test |
|---|---|---|---|---|
| **T1** | Fix 7 parser edge-case defects (`/-` multi-item, `+` split, mixed fractions `1 1/2`, leftover `per kg` unit, `rupaiye` currency, `wala`/`wali`/`wale` filler, `x`/`*` multiplier) | Working MVP (30%) + Tech reliability (25%) | `parser.js`, `tests/parser.test.js` | `node --test tests/parser.test.js` passes all 15 existing + new regression tests with `0` failures and `0` unparsed on valid inputs. |
| **T2** | Add visible warm-paper **Engine & Voice Proof** strip with live `provider`, `engine/model`, `latency (ms)`, `status`, honest local/no-secret note, and unsaved sample label | AI/Sponsor Proof (25%) + Honesty | `index.html`, `styles.css`, `app.js` | Headless Chromium shows Engine Proof bar on load; clicking Sample bill updates latency (`ms`), status (`Parsed 4/4`), and `Sample (unsaved)` tag; expandable honesty note visible; zero purple/blue hexes. |
| **T3** | Fix Step 4 reminder auto-selection on load, guard empty/₹0 reminder state, and add `WhatsApp` (`wa.me/?text=...`) deep-link | Working MVP (30%) + Deck Slide 6 + Demo | `index.html`, `app.js`, `styles.css` | After saving Karthik (₹310) and reloading, Step 4 auto-loads Karthik & `₹310`; when 0 pending & empty, reminder shows clear prompt state and WhatsApp link encodes the exact message cleanly. |
| **T4** | Polish `<30s` demo UX: `spellcheck="false"` on Tanglish/Hinglish textareas, scroll `#billSection` into view on **Sample bill** (desktop + mobile), collapsible **Today's bills** audit log (`<details>`), align `theme-color` (`#F3EDE2`) | UX Polish (20%) + Demo Moment | `index.html`, `app.js`, `styles.css` | Chromium check: `#orderInput` & `#reminderText` have `spellcheck="false"`; Sample bill brings `#billSection` into viewport on 1280px; **Today's bills** log lists both paid & udhaar entries summing to `Today's total`; `0px` overflow & `0` `<44px` targets at 360px/390px/1280px. |
| **T5** | Sharpen `README.md` judge quickstart; write `SUBMISSION.md` (30 Dec copy) and `DEMO_SCRIPT.md` (90s walkthrough) | Submission deadline (30 Dec) + Demo (20%) | `README.md`, `SUBMISSION.md`, `DEMO_SCRIPT.md` | All links resolve to existing files or live URL; zero fabricated metrics/sponsors; concise copy-ready submission answers. |
| **T6** | Final verification pass: parser tests, hex color audit, headless Chromium visual + E2E check (`360/390/1280`), verify live GitHub Pages HTTP `200` and content synced, update `CAPTAIN.md` final ledger | Ship discipline | `CAPTAIN.md` (and any tiny fix found) | All checks green, all commits pushed to `origin/main`, live URL updated. |

---

## 6. Execution Log

- Baseline audit (`b91ab17`): `15/15` parser tests green · live URL `200 OK` · Chromium `360/390/1280` `0px` overflow, `0` `<44px` targets, `0` console errors · 7 parser edge defects + reminder reload bug + missing AI proof strip + spellcheck squiggles + missing `SUBMISSION.md`/`DEMO_SCRIPT.md` identified.
- `f5332ab` — Plan committed (`CAPTAIN.md`).
- `f4041d8` — **T1** Fixed 7 parser defects (`/-`, `+`, mixed fractions, `per kg`/`each` after currency, `rupaiye`/`rupai`/`rupaai`/`roopay`, `wala`/`wali`/`wale`, `2*10`/`2 x 10`). **Evidence:** `16/16` Node tests pass (`126ms`).
- `3f75691` — **T2** Added visible **Engine & Voice Proof** strip (`provider`, `engine`, `latency ms`, `status`, honest cloud-AI/mock note, live Web Speech API status) + explicit **unsaved** sample banner. **Evidence:** Chromium verified `Local browser · 0 keys | BolbillParser v1.0 | 0.2–2.7 ms | Sample · 4/4 (unsaved)`, `0` errors.
- `d1c6fdc` — **T3** Fixed Step 4 reminder auto-selection on reload, guarded empty/`₹0` reminder state, added `WhatsApp` (`wa.me/?text=...`) deep link. **Evidence:** Chromium verified empty state disabled, reload auto-selected `Karthik (₹250/₹310)`, valid `https://wa.me/?text=...` link.
- `e362577` — **T4** Disabled `spellcheck` on Tanglish/Hinglish textareas, scrolled `#billSection` into view on **Sample bill** (desktop `top: 84px`), added collapsible **Today's bills** audit log, aligned `theme-color` (`#F3EDE2`). **Evidence:** Chromium `360/390/1280` `0px` overflow, `0` `<44px` targets, `0` errors, `43` unique hexes (`0` purple/blue), `0` secrets.
- `edf420b` — **T5** Updated `README.md` judge quickstart, created `SUBMISSION.md` (30 Dec copy) and `DEMO_SCRIPT.md` (90s walkthrough). **Evidence:** GitHub Pages run `52238362524` **success**, live URL serves `engineProof`, `whatsappReminderLink`, and `todayLogDetails`.

## 7. Scores Before / After

| Criterion | Weight | Before (`b91ab17`) | After (`edf420b`) | Why it moved |
|---|---:|---:|---:|---|
| 1. Problem & Impact | 25% | 7.0 | 8.5 | Added WhatsApp reminder deep link (deck Slide 6) + auditable **Today's bills** log |
| 2. Working MVP & Reliability | 30% | 6.5 | 8.5 | Fixed 7 parser edge defects + reminder reload bug + empty `₹0` guard + 16/16 tests + Chromium E2E across 3 viewports |
| 3. AI / Technical Proof & Honesty | 25% | 4.0 | 8.0 | Visible live `provider / engine / latency / status` strip, explicit zero-secret & no-mock-AI disclosure |
| 4. UX Polish, Demo & Submission | 20% | 6.5 | 8.5 | Zero red squiggles, Sample bill auto-scrolls to receipt on desktop, `README.md` quickstart, `SUBMISSION.md`, `DEMO_SCRIPT.md` |
| **Weighted Total** | **100%** | **6.00 / 10** | **8.38 / 10** | **+2.38** (honest ceiling without live noisy-counter ASR backend) |
