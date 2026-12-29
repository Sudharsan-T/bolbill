<img src="assets/icon.svg" width="56" height="56" alt="Bolbill">

# Bolbill

**Live demo:** https://sudharsan-t.github.io/bolbill/

Voice bills and udhaar tracking for small neighbourhood shops.

## What it does

Speak or type an order in Tanglish or Hinglish, check the editable receipt, and save it as a paid bill or pending udhaar. It handles local number words and fractions like `arai`, `dedh`, `dhai`, and `1 1/2`, works out gram and ml prices against per kg and per litre rates, and keeps daily totals and customer credit across page refreshes. When someone owes money, it writes a polite Tanglish or Hinglish reminder you can read aloud, copy, share, or open in WhatsApp.

A sample bill button lets anyone try the full flow right away, and it stays marked unsaved until you save it. Real shop counter testing has not been done yet. The script and blank log live in [PROOF.md](PROOF.md).

## What we use

Plain HTML, CSS, and JavaScript hosted on GitHub Pages with no build step or backend server. A local JavaScript parser (`parser.js`) runs offline by default with no API key needed. Voice input and read aloud use the browser Web Speech API when available, and typing always works. Saved bills stay in browser `localStorage` on the same device. An optional OpenAI mode (`gpt-4o-mini`) is off by default. If you enter your own key, it stays in tab memory only and falls back to the local parser when a key is missing or a call fails.

## How to run

```bash
python3 -m http.server 4173
node --test tests/parser.test.js
```

Open `http://localhost:4173` in your browser. All 19 parser tests pass.

## More

* [Pitch deck PDF](docs/bolbill-deck.pdf)
* [Demo script](DEMO_SCRIPT.md)
* [Field test script (not run yet)](PROOF.md)
