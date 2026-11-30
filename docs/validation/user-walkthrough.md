# Simulated visitors

24 / 24 steps behaved as expected — 2026-11-30, production build, headless Chromium.

No errors in the console.

| # | Who | Did | Expected | OK |
|---|---|---|---|---|
| 1 | desktop | Opens neuronium.ai | The hero: NEURONIUM, the line, the bar typing a task | ✅ |
| 2 | desktop | Writes a task into the hero bar and sends it | The platform opens with the task — https://platform.neuronium.ai/?task=Prepare%20the%20board%20meeting%20pack | ✅ |
| 3 | desktop | One flick down | Exactly one block on: AI Superagent in your business — at 1 | ✅ |
| 4 | desktop | One flick down | Exactly one block on: 100 AI employees — at 2 | ✅ |
| 5 | desktop | One flick down | Exactly one block on: Cases — at 3 | ✅ |
| 6 | desktop | One flick down | Exactly one block on: Pricing — at 4 | ✅ |
| 7 | desktop | One flick down | Exactly one block on: Run your AI business — at 5 | ✅ |
| 8 | desktop | Searches the table for “meeting” and presses Enter | The first match is chosen, its name and interface beside the table — {"name":"Knowledge Management","n":5} | ✅ |
| 9 | desktop | Writes into the chosen AI employee’s bar | The product opens at that AI employee with the task — https://management.neuronium.ai/km?q=Chase%20the%20unpaid%20invoices%20from%20October | ✅ |
| 10 | desktop | Points at the flowing cases and opens one | The row holds; a case page opens — Every security question on a demo ends with “I’ll get back to you” | ✅ |
| 11 | desktop | Picks Team at 100 workforce units and starts the trial | $1,330 a month; the platform opens with plan=team&workforce=100 — 1,330 · https://platform.neuronium.ai/?plan=team&workforce=100 | ✅ |
| 12 | desktop | Contact sales on Enterprise, fills the card and sends | Sent; the reply goes to ops@example.com — Sent. We’ll reply to ops@example.com.Write another | ✅ |
| 13 | phone | Swipes up | AI Superagent in your business, no sideways scroll — 1 swipe(s) | ✅ |
| 14 | phone | Swipes up | 100 AI employees, no sideways scroll — 1 swipe(s) | ✅ |
| 15 | phone | Swipes up | Cases, no sideways scroll — 1 swipe(s) | ✅ |
| 16 | phone | Swipes up | Pricing, no sideways scroll — 1 swipe(s) | ✅ |
| 17 | phone | Swipes up | Run your AI business, no sideways scroll — 1 swipe(s) | ✅ |
| 18 | phone | Taps the Sales chip, then its fourth element | 44 · Sq, Personalized Sequences, with its bar — {"name":"Personalized Sequences","chips":"Sales"} | ✅ |
| 19 | phone | Opens the menu and taps RU | The same block in Russian, at /ru/ — http://127.0.0.1:4173/ru/#employees | ✅ |
| 20 | keyboard | PageDown | The next block: the AI Superagent | ✅ |
| 21 | keyboard | PageDown again | AI Employees | ✅ |
| 22 | keyboard | Tabs into the table, presses ↓ and → | Element 12 · Cs is chosen and focused; its card follows — {"focus":"12","name":"Candidates Search"} | ✅ |
| 23 | keyboard | End inside the table | The last element of the row (20 · Rv); the deck stays — focus 20 | ✅ |
| 24 | keyboard | End outside the table | The last block — block 5 | ✅ |
