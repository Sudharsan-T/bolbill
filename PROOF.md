# Bolbill — Real Shop Field Test Script & Proof Log

> **STATUS: NO REAL SHOP TEST DONE YET**
>
> Zero neighbourhood shop visits, zero live counter trials, and zero real-customer voice transcripts have been recorded yet. All expected outputs below are verified **only** by running `parser.js` locally in Node — not in a noisy shop with a real phone, mic, and shopkeeper. Do **not** cite any metric from this file as field-tested until filled in with dated, honest observations.

---

## Goal & Setup

- **Live app:** https://sudharsan-t.github.io/bolbill/
- **Mode under test:** Start in **`Local parser (default, offline)`** (zero API key). Optionally repeat 2–3 lines in **`Live LLM (BYO key)`** only if testing with your own key; log which mode actually ran (including any automatic fallback to local).
- **Language switch:** Set both header and Step 04 reminder toggle to **Tanglish**.
- **Privacy rule:** Test with a **made-up customer name** (e.g., `TestCustomer`) or get explicit verbal permission before using any real customer's name/number. Do **not** send WhatsApp reminders to real customers during a trial unless the shopkeeper asks and approves.
- **What to bring:** One Android phone (Chrome, `ta-IN` mic permission ready), a second device or paper sheet to time & log, and optional pen/calculator to compare against the shop's normal billing speed.

---

## Step-by-Step Shop Test Script (10–15 minutes)

1. **Permission & baseline (2 min)**
   - Ask the shopkeeper for 10 minutes between rushes to test a free browser billing tool on **your phone** (no install, no login, no data uploaded in local mode).
   - Note their normal method (mental math, calculator, notebook) and ask how they currently track udhaar.
   - Open https://sudharsan-t.github.io/bolbill/ in a clean tab so **Today's total** and **Pending udhaar** start at `₹0`.

2. **Quick orientation (1 min)**
   - Hand the phone to the shopkeeper (or hold side-by-side) and do **one** quick run using the **Sample bill** button so they see what an editable receipt looks like (note it is labelled **unsaved**). Clear/overwrite it before running the Tanglish lines below.

3. **Run the exact Tanglish test lines (5–7 min)**
   - Read each line from the table below aloud at normal counter pace using the **Mic** (`ta-IN`), **without** coaching or slowing down unnaturally.
   - Wait for the receipt to render. Record the **raw transcript** produced by Web Speech API (verbatim, mistakes included) and the **engine status/latency** shown in the Step 01 telemetry bar.
   - If the mic fails, is unavailable, or garbles the line beyond recognition, **mark voice as Fail/Partial**, then **type the exact same line** into the input box and tap **Parse** (or press `Ctrl/Cmd+Enter`) to test `parser.js` separately.
   - If the parsed receipt differs from the expected total, note every manual edit the shopkeeper has to make.

4. **End-to-end udhaar & reminder check (2 min)**
   - After Line T3 (`₹210`) or Line T2 (`₹210`), enter customer name `TestCustomer` and tap **Save udhaar**.
   - Check that **Today's total** and **Pending udhaar** jump immediately.
   - **Reload the page** (`F5` / pull-to-refresh). Confirm `TestCustomer` and the Step 04 reminder survive the reload.
   - Verify the Tanglish reminder reads:
     ```text
     Vanakkam TestCustomer, kadaiyil unga pending bill ₹210 irukku. Vasadhiyaaga irukkumbodhu anuppidunga. Romba nandri!
     ```
   - Test **Copy text** and **Speak reminder** (do not tap send inside WhatsApp unless testing on your own number).
   - Tap **Mark paid** and verify the **Undo** toast restores the pending balance if tapped.

5. **Real counter bill (optional, 2 min)**
   - With permission, ask the shopkeeper to speak **1–3 real items** from their own shelf (no customer phone number or personal info). Record exactly what they say naturally in Tanglish — even if Bolbill fails to parse it.

6. **3-question debrief (2 min)**
   - *"Would you actually press a button like this when 3 customers are waiting, or is paper/mental math faster?"*
   - *"What single mistake annoyed you most just now?"*
   - *"If this stayed free on your phone, what would make you open it again tomorrow morning?"*

---

## Exact Tanglish Test Lines (Verified Against `parser.js`)

Run in order. Expected outputs below come from `node` running `parser.js` directly — **not** from live voice recognition yet.

| ID | Exact Tanglish line (speak or type) | Expected parsed items | Expected unparsed | Expected total | What it stress-tests |
|---|---|---|---|---|---|
| **T1** | `2 kilo arisi 60 rupees, 1 litre paal 30` | `Arisi` 2 kg @ ₹60 = ₹120; `Paal` 1 L @ ₹30 = ₹30 | none | **₹150** | Baseline mixed digits + Tanglish items |
| **T2** | `2 kg arisi @60, 1L paal 30, arai kilo paruppu 120` | `Arisi` 2 kg @ ₹60 = ₹120; `Paal` 1 L @ ₹30 = ₹30; `Paruppu` 0.5 kg @ ₹120 = ₹60 | none | **₹210** | `@` rate, stuck `1L`, `arai` (0.5) |
| **T3** | `rendu kilo sakkarai 45 roobai, arai kilo paruppu 120, onnarai kilo thakkali 40` | `Sakkarai` 2 kg @ ₹45 = ₹90; `Paruppu` 0.5 kg @ ₹120 = ₹60; `Thakkali` 1.5 kg @ ₹40 = ₹60 | none | **₹210** | Tanglish word numbers (`rendu`, `arai`, `onnarai`) + `roobai` |
| **T4** | `250g tea rs 80, 2 packet biscuit 20 each, 1 dozen muttai 72` | `Tea` 250 g @ ₹80/kg = ₹20; `Biscuit` 2 pkt @ ₹20 = ₹40; `Muttai` 1 dozen @ ₹72 = ₹72 | none | **₹132** | Per-kg gram math + `each` + `dozen` |
| **T5** | `500 ml ennai 160, 1 pkt maida 45, moonu packet maggi 14 each` | `Ennai` 500 ml @ ₹160/L = ₹80; `Maida` 1 pkt @ ₹45 = ₹45; `Maggi` 3 pkt @ ₹14 = ₹42 | none | **₹167** | Per-L ml math + `moonu` + `pkt`/`packet` |
| **T6** | `onnu kilo vengayam 40, kaal kilo poondu 200, 2 btl thengai ennai 180` | `Vengayam` 1 kg @ ₹40 = ₹40; `Poondu` 0.25 kg @ ₹200 = ₹50; `Thengai Ennai` 2 bottle @ ₹180 = ₹360 | none | **₹450** | `onnu`, `kaal` (0.25), multi-word item, `btl` |
| **T7** | `mukkaal kilo vengayam 40, rendarai litre paal 54` | `Vengayam` 0.75 kg @ ₹40 = ₹30; `Paal` 2.5 L @ ₹54 = ₹135 | none | **₹165** | `mukkaal` (0.75), `rendarai` (2.5) |
| **T8** | `2 kg arshi 60, 1 kg parupu 120, 2 pkt biscut @10` | `Arisi` 2 kg @ ₹60 = ₹120; `Paruppu` 1 kg @ ₹120 = ₹120; `Biscuit` 2 pkt @ ₹10 = ₹20 | none | **₹260** | Common ASR/typing spelling variants |
| **T9** | `1 mootai arisi ₹1,200, 2 kattu keerai 20, 1 pottalam ulli 40` | `Arisi` 1 bag @ ₹1,200 = ₹1,200; `Keerai` 2 bundle @ ₹20 = ₹40; `Ulli` 1 pkt @ ₹40 = ₹40 | none | **₹1,280** | Indian comma amount + local units (`mootai`, `kattu`, `pottalam`) |
| **T10** | `rendu kilo arisi aruvathu roobai, oru litre paal muppadhu` | `Arisi` 2 kg @ ₹60 = ₹120; `Paal` 1 L @ ₹30 = ₹30 | none | **₹150** | Spoken word prices (`aruvathu`, `muppadhu`) |
| **T11** | `rendu kilo arisi 60 roobai kudu` | `Arisi` 2 kg @ ₹60 = ₹120 | none | **₹120** | Trailing spoken filler word (`kudu`) |
| **T12** | `2 kg arisi 60/- 1 L paal 30/-` | `Arisi` 2 kg @ ₹60 = ₹120; `Paal` 1 L @ ₹30 = ₹30 | none | **₹150** | Shopkeeper `/-` shorthand without commas |
| **T13** | `2 kg arisi, paal 30` | `Paal` 1 piece @ ₹30 = ₹30 | `2 kg arisi` | **₹30** | **Expected honest failure:** missing price must stay flagged, never guessed |
| **T14** | *(Live shopkeeper line — unscripted)* | *(record exact expectation)* | *(note)* | *(manual math)* | Real accent, slang, background noise |

---

## What to Record

### Session Metadata

| Field | Value |
|---|---|
| Test status | **NO REAL SHOP TEST DONE YET** |
| Date / time | `—` |
| Shop type & rough location (city/area only) | `—` |
| Tester / participant | `—` |
| Phone model & OS | `—` |
| Browser & version | `—` |
| Connection (4G / Wi-Fi / offline) | `—` |
| Background noise (quiet / moderate / loud traffic or crowd) | `—` |
| Mic permission & `ta-IN` Web Speech API available? | `—` |
| Parser mode tested (`local` / `live` BYO-key / fallback) | `—` |
| App commit SHA tested | `—` |

### Per-Line Result Log

Copy a row for each attempt. Never overwrite a failed voice run with a later successful typed run — record both.

| ID | Input method (voice / typed) | Mode used (local / live / fallback) | Raw transcript or typed text (verbatim) | Parsed items & total | Expected total | Unparsed items | Manual edits needed | Time (sec) | Telemetry ms | Pass / Partial / Fail | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | — | — | — | — | ₹150 | — | — | — | — | — | — |
| T2 | — | — | — | — | ₹210 | — | — | — | — | — | — |
| T3 | — | — | — | — | ₹210 | — | — | — | — | — | — |
| T4 | — | — | — | — | ₹132 | — | — | — | — | — | — |
| T5 | — | — | — | — | ₹167 | — | — | — | — | — | — |
| T6 | — | — | — | — | ₹450 | — | — | — | — | — | — |
| T7 | — | — | — | — | ₹165 | — | — | — | — | — | — |
| T8 | — | — | — | — | ₹260 | — | — | — | — | — | — |
| T9 | — | — | — | — | ₹1,280 | — | — | — | — | — | — |
| T10 | — | — | — | — | ₹150 | — | — | — | — | — | — |
| T11 | — | — | — | — | ₹120 | — | — | — | — | — | — |
| T12 | — | — | — | — | ₹150 | — | — | — | — | — | — |
| T13 | — | — | — | — | ₹30 (`2 kg arisi` unparsed) | — | — | — | — | — | — |
| T14 | — | — | — | — | — | — | — | — | — | — | — |

### Flow & Ledger Checks

| Check | Result (Pass / Fail / Not run) | Notes |
|---|---|---|
| Save udhaar updates **Today's total** and **Pending udhaar** | Not run | — |
| Reload persists `TestCustomer` and Step 04 reminder | Not run | — |
| **Today's bills** log matches saved amount | Not run | — |
| **Speak reminder** plays aloud clearly in `ta-IN` / default voice | Not run | — |
| **Copy text** copies exact polite Tanglish message | Not run | — |
| **WhatsApp** opens pre-filled `wa.me/?text=...` link (no send required) | Not run | — |
| **Mark paid** drops pending total and **Undo** restores it | Not run | — |
| Baseline comparison: seconds for same 3-item bill via shop's current method | Not run | `— sec` |

### Shopkeeper Feedback (Verbatim, Do Not Polish)

- **Current billing & udhaar method:** `—`
- **Reaction to speed (vs paper / calculator):** `—`
- **Biggest friction or failure observed:** `—`
- **Exact quote (Tamil/Tanglish/English):** `—`
- **Would they use it again tomorrow? (Yes / Maybe / No + why):** `—`

### Optional Evidence Checklist (Blur Customer Info)

- [ ] Photo or screenshot of receipt total matching T2/T3 (`₹210`)
- [ ] Screenshot of Web Speech API raw transcript (including at least one noisy/imperfect result if it happened)
- [ ] Screenshot of post-reload udhaar ledger with `TestCustomer`
- [ ] Short screen recording (15–30 s) of one voice bill end-to-end
- [ ] Customer names, phone numbers, and shop address redacted before committing

---

## Honest Reporting Rules

- Keep the **`NO REAL SHOP TEST DONE YET`** banner until at least one real shop session is filled in with date, device, verbatim transcripts, and shopkeeper feedback.
- Report **voice accuracy** and **typed parser accuracy** separately — Web Speech API errors are real counter failures even if `parser.js` passes when typed.
- Count **manual edits** explicitly; a bill that needed 3 fixes is **Partial**, not **Pass**.
- Record failures and unparsed words verbatim — they are the actual roadmap evidence.
