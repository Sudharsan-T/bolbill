# Bolbill — 90-Second Demo Recording Order

> **HONEST STATUS: NO REAL SHOP TEST DONE YET**
>
> Zero neighbourhood shop visits, zero live counter trials, zero real-customer voice transcripts, and zero user metrics have been collected yet. Every figure in this script is verified only against local `parser.js` tests (`19/19` passing in Node) and the live browser UI. Do **not** imply in narration or captions that a real kirana shop has tested Bolbill until [PROOF.md](PROOF.md) is filled in with dated, honest observations.

This is the exact, current 90-second recording order matching the live UI labels in `index.html` and `app.js` (superseding the older button names in [DEMO_SCRIPT.md](DEMO_SCRIPT.md)).

---

## Pre-Recording Setup (Before Hitting Record)

1. Open a clean incognito/fresh tab on **https://sudharsan-t.github.io/bolbill/** (so `localStorage` is empty and hero cards start at **`₹0` / `₹0`**).
2. Confirm header language is set to **Tanglish** and Step 01 parser mode is set to **`Local parser (default, offline)`** (zero API key entered).
3. Keep the screen at `1280px` desktop (to show Step 01–04 together) **or** `390×844` mobile if recording a phone demo.
4. Keep a local backup server ready in case venue Wi-Fi drops:
   ```bash
   python3 -m http.server 4173
   ```
5. Do **not** rely on live venue microphone audio for the recording — use the one-tap sample, tappable chips, and typed input so every take is deterministic and crisp.

---

## Exact 90-Second Recording Order

| Time | Beat | Exact Action on Screen | What Must Show on Screen | Spoken Line (Short & Honest) |
|---|---|---|---|---|
| **0:00 – 0:10** (10s) | Hook & Honest Scope | Hold on the hero section. Do not click yet. | `Stop typing slow bills. Speak & bill it.`, pill `0 API KEYS · LOCAL ONLY`, `TODAY'S TOTAL ₹0`, `PENDING UDHAAR ₹0`. | *"Small kirana shops speak Tanglish and Hinglish at the counter — not English menus. Bolbill turns that into a bill, udhaar entry, and polite reminder right in the browser, with zero sign-in and zero API key. This is a live prototype — we have not run a real shop trial yet."* |
| **0:10 – 0:25** (15s) | One-Tap Sample & Engine Proof | 1. Click **`Try sample bill`**.<br>2. Scroll slightly up to Step 01 and click **`Details`** on the telemetry bar (`#engineProof`). | Step 02 shows **`SAMPLE BILL (UNSAVED)`** with 4 Tanglish lines = **`₹250`** (`Arisi 2 kg @ ₹60 = ₹120`, `Paal 1 L @ ₹30 = ₹30`, `Paruppu 500 g @ ₹120/kg = ₹60`, `Biscuit 2 packet @ ₹20 = ₹40`). Telemetry shows `Local parser (default, offline)`, `BolbillParser v1.0`, measured `ms`, status `Sample · 4/4 (unsaved)`, and `Cloud AI / Live LLM: Off by default`. | *"One tap loads an unsaved sample bill with real gram-to-kg math — 500 g paruppu at ₹120/kg is ₹60. Under Details, the engine bar shows what actually runs: deterministic `BolbillParser v1.0` on-device, measured in milliseconds. Live LLM mode is optional BYO-key and off by default."* |
| **0:25 – 0:42** (17s) | Mixed-Language Chip Math | Click the 4th example chip in Step 01: `500ml tel rs 160, 3 pkt maggi 14 each, dedh kilo pyaaz 40`. | Step 02 updates live to **`₹182`**: `Tel 500 ml @ ₹160/L = ₹80`, `Maggi 3 packet @ ₹14 = ₹42`, `Pyaaz 1.5 kg @ ₹40 = ₹60`. Telemetry status shows `Parsed 3/3`. | *"Now a Hinglish chip: `500ml tel rs 160`, `3 pkt maggi 14 each`, and `dedh kilo pyaaz 40`. It handles ml-per-litre math, `each`, and `dedh` as 1.5 kg — exact total ₹182, zero network call."* |
| **0:42 – 0:54** (12s) | Honest Unparsed Handling | Paste/type `2 kg arisi, paal 30` into the Step 01 box and click **`Make bill`** (or press `Ctrl/Cmd+Enter`). | Step 02 parses only `Paal` (`1 piece @ ₹30 = ₹30`). Warning box shows: `Check these words by hand: 2 kg arisi`. Telemetry status shows `Partial 1/2`. | *"If a price is missing, it does not guess. Here `2 kg arisi` has no rate, so Bolbill bills `paal ₹30` and explicitly flags `2 kg arisi` for the shopkeeper to check by hand."* |
| **0:54 – 1:04** (10s) | Clean Tanglish Bill | Click the 1st example chip in Step 01: `2 kg arisi @60, 1L paal 30, arai kilo paruppu 120`. | Step 02 updates to **`₹210`**: `Arisi 2 kg @ ₹60 = ₹120`, `Paal 1 L @ ₹30 = ₹30`, `Paruppu 0.5 kg @ ₹120 = ₹60`. Telemetry status shows `Parsed 3/3`. | *"Let's tap a Tanglish order — `@60`, stuck `1L`, and `arai kilo` for half a kilo — ₹210 total."* |
| **1:04 – 1:18** (14s) | Save Udhaar, Reload & Audit Log | 1. In Step 03, type `Karthik` and click **`Save udhaar`**.<br>2. **Reload the page** (`F5` / refresh).<br>3. Expand **`TODAY'S BILLS`**. | Hero jumps to **`TODAY'S TOTAL ₹210`** and **`PENDING UDHAAR ₹210`**. After reload, `Karthik (₹210)` persists in Step 03, **`TODAY'S BILLS`** shows the saved entry, and Step 04 automatically pre-fills Karthik's reminder. | *"Save it as udhaar for Karthik — totals jump immediately. Now reload the page: everything lives in browser `localStorage`, so Karthik's ₹210, the audit log, and his reminder all survive the refresh."* |
| **1:18 – 1:30** (12s) | Polite Reminder, Settle & Honest Close | 1. In Step 04, verify Tanglish reminder, then toggle **`Hinglish`** and back to **`Tanglish`**.<br>2. Hover/point at **`Speak reminder`**, **`WhatsApp`**, **`Share`**, **`Copy text`**.<br>3. Click **`Mark paid`** on Karthik in Step 03. | Tanglish: `Vanakkam Karthik, kadaiyil unga pending bill ₹210 irukku. Vasadhiyaaga irukkumbodhu anuppidunga. Romba nandri!`<br>Hinglish: `Namaste Karthik ji, dukaan par aapka ₹210 baaki hai. Jab suvidha ho bhej dijiyega. Bahut dhanyavaad!`<br>After **`Mark paid`**: `PENDING UDHAAR` drops to **`₹0`**, toast shows **`Undo`**. | *"Step 04 switches politely between Tanglish and Hinglish, with voice read-aloud, WhatsApp link, Share, and Copy. Mark paid clears pending udhaar to ₹0 with Undo. Next honest milestone: run the Tanglish script in `PROOF.md` at a real kirana counter and log real mic errors."* |

---

## Optional 10-Second Swap (If Recording BYO-Key Mode)

Only if you specifically want to show the optional mode **after** the 90-second core flow (do **not** put real API keys on screen):
- Click **`Live LLM (BYO key)`** with the key field empty (engine shows `BolbillParser v1.0 (no key)` and status `Key needed`), then click **`Make bill`** to show honest fallback to `BolbillParser v1.0` (`Local fallback · X/Y`).
- Switch back to **`Local parser (default, offline)`**.

---

## Honesty Checklist Before Uploading the Video

- [ ] Real shop test status stated clearly: **not done yet** (zero shop visits, zero real customer transcripts).
- [ ] Zero claims of live Web Speech API accuracy in noisy shops (voice depends on browser/device; typing always works).
- [ ] Zero claims of active cloud AI or hidden backend (`Local parser (default, offline)` runs on-device; optional BYO-key mode is off by default and memory-only).
- [ ] All amounts shown on screen match exact parser math (`₹250` sample, `₹182` Hinglish chip, `₹30` + `2 kg arisi` flagged, `₹210` Tanglish udhaar, `₹0` pending after `Mark paid`).
- [ ] No real customer names, phone numbers, or API keys visible in frame.
- [ ] Link `https://sudharsan-t.github.io/bolbill/` and [PROOF.md](PROOF.md) mentioned in the video description.

---

## Verification Status (Before Recording)

- Parser suite: `node --test tests/parser.test.js` (`19/19` passing).
- Sample, chip, unparsed, and reminder outputs in this guide verified directly against `parser.js` in Node.
- Real shop counter test: **Not done yet** — see [PROOF.md](PROOF.md).
