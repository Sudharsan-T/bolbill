# Bolbill — Application Submission Copy (Apply by 30 Dec 2026)

> Copy-ready, honest submission text grounded strictly in the live app (`main` branch). Do not add unverified user counts, revenue, or fake AI claims.

## One-liner

Bolbill lets small Indian shop owners speak or type bills in Tanglish or Hinglish, track udhaar without paper notebooks, and send polite payment reminders in seconds — zero sign-in, zero API key, runs in the browser.

## Live Links

- **Live App:** https://sudharsan-t.github.io/bolbill/
- **Repository:** https://github.com/Sudharsan-T/bolbill
- **Pitch Deck (submitted):** https://github.com/Sudharsan-T/bolbill/blob/main/docs/bolbill-deck.pdf
- **Demo Script (90s):** https://github.com/Sudharsan-T/bolbill/blob/main/DEMO_SCRIPT.md

## Problem

Neighbourhood kirana shop owners serve customers nonstop at busy counters. Formal English billing apps slow them down, while paper notebooks hide pending credit (udhaar), cause missed totals, and make asking regulars for payment awkward. Real counters speak code-mixed Tanglish and Hinglish (`2 kilo arisi @60`, `dedh kilo cheeni 40 rupaye`, `500g paruppu 120`).

## Solution & Key Flows

1. **Speak or type naturally:** Browser voice input (`ta-IN` / `hi-IN`) plus an always-ready text box and tappable Tanglish/Hinglish chips. Live debounced preview + `Ctrl/Cmd+Enter`.
2. **Accurate kirana math:** Handles English, Tanglish, and Hinglish word numbers, fractions (`arai`, `dedh`, `dhai`, `paune`, `saade`, `1 1/2`), stuck/spaced units, `/-` and `+` separators, `2*10` multipliers, `rupaiye`/`roobai`/`@`/`per kg`/`each` markers, and exact gram/ml-to-kg/L calculation.
3. **Editable receipt + honest totals:** Every line is editable/removable with instant rupee totals. **Sample bill** is explicitly labelled **unsaved** until saved as a paid bill or udhaar.
4. **Udhaar ledger + audit log:** Grouped by customer with dates, **Today's total** & **Pending udhaar** cards, collapsible **Today's bills** log, and **Mark paid** with **Undo** toast. Persists across reloads in `localStorage`.
5. **Polite reminders:** Auto-loads the latest pending customer on reload, switches between respectful Tanglish and Hinglish phrasing, and supports **Speak reminder**, **WhatsApp** (`wa.me/?text=...`), **Share**, and **Copy text**.

## AI / Engine Transparency (No Mock Slop, No Secrets)

Every user and judge can open the live **Engine & Voice Proof** strip inside Step 01:

- **Provider:** `Local browser · 0 keys` (switches to `Web Speech API` when actively listening)
- **Engine:** `BolbillParser v1.0` (deterministic on-device lexicon & fraction parser, zero network calls)
- **Latency:** Live measured parse time via `performance.now()` (typically `< 3 ms` on-device)
- **Status:** Real state (`Ready`, `Sample · 4/4 (unsaved)`, `Parsed X/Y`, `Partial X/Y`, `Typing ready (no speech API)`)
- **Cloud AI / Secrets:** **Not active in this build.** Zero API keys committed, zero mocked LLM responses.

## What's Tested

- `node --test tests/parser.test.js`: **16/16 passing** (including regression tests for `/-`, `+`, mixed fractions, `per kg` after currency, `rupaiye`, `wala`, and `x`/`*` multipliers).
- Headless Chromium E2E + responsive check across `360x740`, `390x844`, and `1280x800`: `0` console/page errors, `0px` horizontal overflow, `0` sub-44px touch targets, full reload persistence verified.
- Live GitHub Pages deployment (`https_enforced: true`, `200 OK`).

## Honest Limitations & Build-Round Roadmap (11 Jan Final)

- **Current limits:** Data stays in device-local `localStorage` (clearing browser storage deletes it). Browser speech recognition accuracy varies by browser/device and noisy counters; typing always works as a reliable fallback.
- **Next step if selected:** Optional bring-your-own-key Indic ASR/LLM fallback specifically for noisy counter voice, keeping the zero-key deterministic parser as the instant offline baseline; simple encrypted backup/export across devices.
