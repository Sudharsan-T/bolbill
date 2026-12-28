<img src="assets/icon.svg" width="64" height="64" alt="Bolbill">

# Bolbill

Bolbill helps a small neighbourhood shop owner make a quick bill and track udhaar without slowing down the counter. Speak or type items in Tanglish or Hinglish, check the editable total, track daily sales and pending credit, and send a polite reminder by voice, share sheet, or copy.

Live app: https://sudharsan-t.github.io/bolbill/

Pitch deck: [docs/bolbill-deck.pdf](docs/bolbill-deck.pdf) and notes in [docs/deck.md](docs/deck.md)

## Try it in 30 seconds

1. Open https://sudharsan-t.github.io/bolbill/ on your phone or laptop.
2. Tap **Sample bill** right at the top. A full kirana bill appears immediately with line totals and the grand total.
3. Tap any Tanglish or Hinglish example chip, or type `2 kg arisi @60, 500g paruppu 120, 2 packet biscuit 20 each`, and see each item parsed cleanly.
4. Change a quantity, unit, or rate directly in the bill list and watch the line total and grand total update live.
5. Type a customer name like `Karthik` and tap **Save udhaar**. Look at **Today's total** and **Pending udhaar** at the top jump up right away.
6. In **Polite reminder**, press **Speak reminder** to hear it aloud, or press **Share** or **Copy text**. Then tap **Mark paid** on the customer card to clear their balance.

## Why it wins

Small shops speak natural mixes of Tamil, Hindi, and English at a noisy counter. Bolbill meets them in their own words instead of forcing rigid English menus or paid subscriptions.

Zero setup makes the first impression effortless. There is no sign in, no backend server, and no API key required. Browser voice works where supported, and typing with tappable example chips always works smoothly.

The parser gets everyday kirana math right. It understands digit and word quantities in English, Tanglish, and Hinglish, common item spellings like `arisi`, `chawal`, `paruppu`, `cheeni`, `biscut`, and `muttai`, units including `kg`, `g`, `L`, `ml`, `packet`, `piece`, and `dozen`, and rate styles like `40 rupees`, `40 rs`, `@40`, `40 each`, and `40 per kg`. Grams and ml calculate accurately against per kg and per litre rates instead of blowing up the total.

Everything stays calm and thumb friendly on a narrow phone screen. Daily total and pending udhaar sit side by side at the top, every parsed line is editable and removable, and reminders work aloud or as shareable text.

## What works now

1. One tap **Sample bill** button and clear problem statement on the first screen.
2. Browser voice input with a graceful fallback, debounced live parse preview, `Ctrl/Cmd+Enter` submit, and visible Tanglish and Hinglish example chips that parse on tap.
3. Tested local parser covering common kirana items, word numbers, fractions like `arai`, `dedh`, `dhai`, `paune`, and `saade`, units, rate markers, Indian comma-formatted rupee amounts, and live editable totals.
4. **Save paid bill** for cash sales and **Save udhaar** for credit sales under a customer name, with validation so unnamed priced lines are never silently dropped.
5. At a glance **Today's total** and **Pending udhaar** summary cards side by side at the top.
6. Pending customer ledger with bill details, **Remind**, and **Mark paid** (with an **Undo** toast for accidental taps).
7. Polite Tanglish and Hinglish reminder builder with **Speak reminder**, **Share** (Web Share API with clipboard fallback), and **Copy text**.
8. Responsive warm-paper editorial layout checked from 360px mobile to desktop with no horizontal scrolling and `>= 44px` touch targets.

## Run locally and test

No build step or packages are needed. Open `index.html` directly or serve the folder with any static server:

```bash
python3 -m http.server 4173
```

Run the parser test suite with Node:

```bash
node --test tests/parser.test.js
```

## Current limits

All saved bills and udhaar entries stay inside browser `localStorage` on that device. Clearing browser data removes them. Browser speech recognition depends on device and browser support, and typing always works as a reliable fallback.

## What we use

Plain HTML, CSS and JavaScript. Browser voice handles speaking and listening where supported. Bills and udhaar stay in local storage on the device. GitHub Pages hosts the live app.
