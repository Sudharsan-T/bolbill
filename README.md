<img src="assets/icon.svg" width="64" height="64" alt="Bolbill">

# Bolbill

Bolbill helps a small shop owner make a quick bill and track udhaar. You can speak or type items in Tanglish or Hinglish. The app turns your words into a clean bill, saves credit under a customer name, and speaks a polite reminder back to you.

## How a shop owner uses it

Tap the big speak button and say the items, or type them in the text box. Write lines like 2 kilo arisi 60 rupees, 1 litre paal 30 or do kilo chawal 60 rupaye, ek litre doodh 30. Press Make bill and check the list. You can edit quantity and rate, remove a line, or add a line by hand.

When a regular customer takes goods on credit, type their name and press Save udhaar. Bolbill keeps their pending amount and date inside this browser. When it is time to follow up, pick Tanglish or Hinglish in the reminder box. Read the message or press Speak reminder to hear it aloud.

## How to open it

You do not need to install packages, create an account, or add any key. Open the index.html file in a browser on your phone or computer. You can also serve the folder locally with a simple static file server so browser speech tools work smoothly.

## What works now

Voice input works when your browser supports speech. Typing always works in any browser with no key. The parser reads common number words in English, Tanglish, and Hinglish. It handles units like kilo, gram, litre, ml, packet, and piece, and calculates each line total and the grand total in rupees.

Udhaar saves locally in browser storage with pending totals grouped by customer. You can mark a customer paid when they settle up. Polite reminder text works in both Tanglish and Hinglish and reads aloud with browser voice. A sample bill button lets you test the full flow in seconds without saving fake money.

## Limits right now

Saved udhaar lives only inside the browser where you added it. Clearing browser data removes those entries. Voice recognition depends on what your browser and device support, so results can vary across phones.

## What comes next

For the next round of the AI Build Challenge, Bolbill can add stronger Tanglish and Hinglish speech accuracy. It can also add WhatsApp reminder sharing, daily sales totals, and safe backup across devices so shop records stay protected.
