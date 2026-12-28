# Bolbill — 90-Second Live Demo Script (Final: 11 Jan 2027)

> Keep a fresh incognito/clean tab open on https://sudharsan-t.github.io/bolbill/ so totals start cleanly at `₹0 / ₹0`.

## 0:00 – 0:15 · Hook & Problem
- Show the hero screen (no login wall, warm paper shop ledger, `₹0 / ₹0`).
- Say: *"Small kirana shops speak Tanglish and Hinglish at a noisy counter — not formal English menus. Paper notebooks lose udhaar totals and make reminders awkward. Bolbill turns natural shop speech or typing into a bill and polite reminder in under 30 seconds, with zero sign-in and zero API key."*

## 0:15 – 0:30 · One-Tap Sample Bill & Engine Proof
- Click **Sample bill**. The page scrolls straight to the itemized receipt (`₹250`, 4 items) marked **unsaved**.
- Click **Details** on the **Provider / Engine / Latency / Status** bar under Step 01.
- Say: *"We're honest about what runs here: on-device `BolbillParser v1.0`, measured in milliseconds with zero network calls and zero hidden keys — no fake cloud AI. Browser Web Speech API handles voice where supported, and typing always works."*

## 0:30 – 0:50 · Natural Mixed-Language Math
- Tap the Hinglish chip: `500ml tel rs 160, 3 pkt maggi 14 each, dedh kilo pyaaz 40`.
- Point to `500 ml` calculating against `₹160/L = ₹80`, `dedh` = `1.5 kg`, and `Grand total = ₹182`.
- Also type `2 kg rice 60/- + 1 1/2 kg sugar 44` (shows live preview, press `Ctrl+Enter`) or edit Arisi qty live (`2 → 3`).

## 0:50 – 1:15 · Save Udhaar, Reload Persistence & Audit Log
- Type customer name `Karthik` → tap **Save udhaar**.
- Point to **Today's total** and **Pending udhaar** jumping immediately.
- **Reload the page** live: Karthik stays in the ledger **and** Step 04 automatically pre-fills his polite reminder (no `₹0` blank state).
- Expand **Today's bills** to show the exact auditable entry.

## 1:15 – 1:30 · Polite Reminder & Close
- Toggle **Tanglish ↔ Hinglish** in Step 04 and watch the tone switch (`Vanakkam` ↔ `Namaste`).
- Point to **Speak reminder**, **WhatsApp** (`wa.me` deep link), **Share**, and **Copy text**.
- Tap **Mark paid** → totals drop to `₹0`, show the **Undo** toast, and close:
  *"Zero setup, honest on-device speed, real kirana math, and respectful reminders. Live right now at sudharsan-t.github.io/bolbill."*

## Backup Plan if Mic / Wifi Fails
- Everything except initial page load (and Google Fonts fallback) works offline/locally.
- Never rely on noisy venue mic — use the tappable Tanglish/Hinglish chips and live typing; keep a local static copy ready with `python3 -m http.server 4173`.
