# Neuronium — Run AI Business with AI Operating System

The site of **Neuronium**, the AI Operating System by Andre AI Technologies (a Dataist AI label), at **neuronium.ai**.
Full-screen blocks, one gesture per block, over one continuous WebGL light field — and, around them, a page for each
of the 100 AI employees and for each of their 1 000 cases, in **English and Russian**.

100 ready AI employees are shown as elements of a periodic table; Neuronium is element 0 (**Nr**).

| Address | What it is |
|---|---|
| `/` · `/ru/` | the landing (a deck): Hero → AI Superagent → **AI Employees** → Cases → Pricing → Run your AI business |
| `/knowledge-management/` · `/ru/…` | AI Knowledge Management (element 1), a deck of its own |
| `/ai-employees/<id>/` · `/ru/…` | each of the other 99 AI employees: its line, its bar, its interface, how it works, its cases, pricing |
| `/cases/` · `/ru/cases/` | every case, with a search that takes the visitor's own words, and filters |
| `/cases/<id>/` · `/ru/…` | one case: the problem, how it gets solved in three steps, what changes, the bar with its request |

![Desktop, the landing](docs/screenshots/sheets/1440x900.jpg)

## Run it

```bash
npm install
npm run dev          # http://localhost:5173 — /ru/…, /cases/… and /ai-employees/… work there too
npm run build        # content → type-check → bundles → pages rendered ahead of time → dist/
npm run preview      # serve dist/ at http://localhost:4173
```

Requires Node 20.19+ or 22.12+. The build is a static site (`dist/`) and can be hosted anywhere.

`npm run build` runs, in order: `scripts/build-content.mjs` (the content per language, below), `tsc -b`, `vite build`
(the landing, the Knowledge Management page and the template of the pages), `vite build --ssr src/pages/entry-server.tsx`
(the same pages for Node) and `scripts/prerender.mjs`, which writes every page out as a file with its own title,
description, canonical address and hreflang twin, the Russian copies of the two decks, `sitemap.xml` and `robots.txt`.

## Sizes — one rule with andre.technology

Up to a 1440-pixel-wide window everything has its laptop size. From there it grows gently with the window:
`--s = clamp(1, 1 + (width − 1440) / 3200, 1.35)` — ×1.15 at 1920, ×1.35 from about 2560. A script in every page's
`<head>` (`vite.config.ts → HEAD`) sets it before anything is drawn; the menu, every block (its `.slide__frame`, through
CSS `zoom`, together with `--fit`, which shrinks a block that is too tall) and the pages grow with it. andre.technology
uses the same numbers, so the two sites look the same size side by side.

## English and Russian

The language is the address: Russian pages are under `/ru/` and are their own pages for search engines (`hreflang` both
ways, `sitemap.xml`). **EN | RU** in the menu — as on andre.technology — goes to the same page in the other language and
remembers the choice (`localStorage['nr:lang']`): an English address opened later by someone who chose Russian goes to
its Russian twin. Texts are written in both languages in place (`L(en, ru)`, `src/i18n/lang.ts`); the content of the
100 AI employees and their cases has both in one object (`docs/CONTENT-GUIDE.md`). Links into the product say `lang=ru`
on Russian pages.

## The blocks

| # | Block | What it shows |
|---|---|---|
| 1 | Hero | **NEURONIUM** · “Run AI Business with AI Operating System”, and the bar: business tasks type themselves, then “Try it yourself”; a task goes to the platform as `?task=`. |
| 2 | AI Superagent works in your business context | The brain of tools in three dimensions, in the style of the old picture — points and connections, violet to orange at the front: two hemispheres meeting along the outline, turning slowly to and fro (the pointer leans it), near points and connections larger and brighter, far ones smaller, dimmer and out of focus (`brain3d.ts` — the geometry, `Brain.tsx` — the drawing on a canvas). The tools sit on both hemispheres — conversations along the top on the far one, knowledge and data along the bottom on the near one — so their icons show nearer and farther; three commands type themselves and the AI Superagent runs each one's way through the tools it needs. **While the visitor writes their own task, the brain keeps working**: the agent walks on calmly, and as soon as the task names a tool (or something that lives in one — a letter, a call, a table, a bug, in English or Russian) its way goes through that tool (`wayOf` in `Brain.tsx`). |
| 3 | **AI Employees** | The periodic table of all 100, with search (names in both languages, symbol, number, department, tool, what it does). Beside it the chosen one at work: its element and department, its name, what it does in **two lines**, its piece of interface (its part of the department's interface, lit) and its bar, which types its own requests and opens the product at that AI employee (`?employee=<id>&task=`; Knowledge Management opens itself with `?q=`). Until the visitor picks an element, the block walks one AI employee of each department. Phones: department chips, the chosen department's ten elements, the chosen one below. |
| 4 | Cases | Two rows of cases from the case base flow by; each opens its page. A search above them takes the visitor's own words and opens `/cases/?q=…`. |
| 5 | Pricing | Own key, Pro, Team, Enterprise — see below. |
| 6 | Run Your AI Business | The bar (the task goes to the platform), “Explore 100 AI employees”, and the foot: the AIT logo, the socials of the page's language, Terms, Privacy. |

The ten department blocks (Management, HR, …) and the Custom use cases block are built and stay hidden
(`src/data/release.ts`). There is no FAQ.

### Where the buttons lead

| Button | Leads to | Variable |
|---|---|---|
| “Open AI OS” (menu), the hero's and the last block's bar, “About Platform” | `https://platform.neuronium.ai/` (`?task=`) | `VITE_PLATFORM_URL` |
| An AI employee's bar (block 3, its page, a case's page) | `platform…/?employee=<product id>&task=…`; element 1: `management.neuronium.ai/km?q=…` | `VITE_PLATFORM_URL`, `VITE_KM_URL` |
| “Start Free Trial” | `platform…/?plan=own` · `?plan=pro&workforce=3` · `?plan=team&workforce=30` | `VITE_PLATFORM_URL` |
| “Contact sales” on Enterprise | the “Write to us” widget, about the plan (or a sales page) | `VITE_SALES_URL` |
| “Open source” | `https://github.com/andre-kuzminykh` | `GITHUB_URL` in `links.ts` |
| Terms of Use · Privacy Policy | andre.technology's pages (`/ru/` ones on Russian pages) | `VITE_TERMS_URL` · `VITE_PRIVACY_URL` |

The product ids of the 100 AI employees are those of the product registry (`andre-kuzminykh/nr · registry/modules.json`),
copied into `src/data/registry.ts`. On Russian pages every link into the product adds `lang=ru`.

## Pricing

A monthly subscription in **AI workforce**: one unit is about one person's full-time routine work for a month (the
owner's definition; the product measures it — `nr · docs/WORKSPACES.md §10a`). One formula for the whole ecosystem,
andre.technology included (`workforcePrice`, `src/data/pricing.ts`):

`price(N) = N × (20 − 10/3 · log10 N)`, rounded: under $100 to the dollar, $100–999 to $5, from $1,000 to $10.

| Units | 1 | 3 | 10 | 30 | 100 |
|---|---|---|---|---|---|
| Price a month | $20 | $55 | $165 | $450 | $1,330 |

| Plan | For | Price |
|---|---|---|
| **Own key** | your own AI provider key | $19 / month (no shared workspace) |
| **Pro** | solo builders and small teams, up to 10 people | 1 · 3 · 10 units → $20 · $55 · $165 |
| **Team** | up to 100 people, shared workspace | 10 · 30 · 100 units → $165 · $450 · $1,330 |
| **Enterprise** | more than 100 people | Contact sales |

No decimals anywhere. The card says what one unit is, once.

## Cases and the 100 AI employees' content

`src/data/content/features/<department>.json` (the department's 10 AI employees: name, the two-line `line`, `about`,
three `how` steps, three `asks`, `tools`) and `src/data/content/cases/<department>.json` (100 cases — ten per AI
employee: title, who, problem, three steps, outcome, the request to type, tags; an industry and a size), both languages
in one object. The contract — voice, lengths, what is never written (no invented customers or numbers) — is
[`docs/CONTENT-GUIDE.md`](docs/CONTENT-GUIDE.md); `npm run validate:content` checks it.

`scripts/build-content.mjs` turns them into one file per language in `src/data/generated/` (not in git): the landing
loads its own language's AI employees after it has drawn; the cases block loads 24 picked cases; `/cases/` loads the
search index of its language (title, who, problem, tags). The search (`src/lib/search.ts`) runs in the browser: words
are reduced to a rough stem in English and Russian, a stem also matches a longer word it starts, and every word found
counts more than one word found many times. With nothing typed, `/cases/` lists every case by department and AI employee
(HTML made once at build time, so the page stays light and every case is one click from search engines).

## Write to us

The button in the bottom-right corner of every block and page opens a card: **email or Telegram**, subject and an
optional message. Each message goes **two ways at once** and counts as sent when either answers OK:

- **FormSubmit** (`VITE_FORM_URL`, default `https://formsubmit.co/ajax/admin@andre.technology`) emails it to the owner
  with no server of ours — the address andre.technology already uses.
- **The relay** (`VITE_RELAY_URL`) posts it to the owner's **Telegram** (and email): `{ site, kind, contact, subject,
  message, page, lang, website }`. [`api/contact.js`](api/contact.js) is such a relay for Vercel (`TELEGRAM_BOT_TOKEN`,
  `TELEGRAM_CHAT_ID`, optionally `RESEND_API_KEY`); andre.technology's relay takes the same message. Until a relay is
  deployed, set nothing: messages still arrive by email. On GitHub Pages set the repository variable `RELAY_URL`
  (Settings → Secrets and variables → Actions → Variables); the deploy passes it to the build.

If both fail, the card says so and offers a plain email to support@neuronium.ai with the subject filled in. A hidden
field catches bots. `npm run validate:api` checks the relay with stand-ins (nothing is sent).

## Hosting on neuronium.ai

The site is published on **GitHub Pages**: every push to `main` runs
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which builds the site (`npm ci`,
`npm run build`) and deploys `dist/`. Every address is a file (`/cases/<id>/index.html`, `/ru/…`), so no rewrite rules are
needed; any other address gets [`404.html`](public/404.html), which leads back home. `public/CNAME` holds `neuronium.ai`.

**1. GitHub: turn Pages on (once).** The repository → **Settings → Pages** → Source: **GitHub Actions**; run
**Actions → deploy-pages → Run workflow** once; **Custom domain**: `neuronium.ai`, then **Enforce HTTPS**. Pages needs
a public repository, or GitHub Pro / Team for a private one.

**2. GoDaddy: point the domain at GitHub Pages.** My Products → Domains → `neuronium.ai` → DNS: remove Forwarding if
set; replace the `A` records for `@` with `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
(optionally the four `AAAA`: `2606:50c0:8000::153` … `8003::153`); `CNAME www` → `andre-kuzminykh.github.io`. Leave
`MX`, `TXT` and `NS` alone. `platform.neuronium.ai` and `management.neuronium.ai` are separate apps: add a `CNAME` for each
to wherever it is hosted.

## Checks

```bash
npm run validate:data      # 100 AI employees: names, order, numbering, unique element symbols
npm run validate:content   # the content of the 100 and their 1 000 cases (docs/CONTENT-GUIDE.md)
npm run validate:api       # the relay, with stand-ins for Vercel, Telegram and the email provider
npm run validate:browser   # every block and page, EN and RU, at ten sizes + what every control does
npm run simulate           # simulated visitors: a laptop trackpad, a phone with swipes, the keyboard alone
```

The browser scripts need Playwright with Chromium and a running `npm run preview` (`BASE_URL=…` to point elsewhere).
They stand in for the product, Knowledge Management and FormSubmit, so nothing leaves the machine. Reports:
[`docs/validation/browser-report.md`](docs/validation/browser-report.md) (26 / 26) and
[`docs/validation/user-walkthrough.md`](docs/validation/user-walkthrough.md) (24 / 24); their screenshots go to `validation/`.

Screenshots of the site as it is: [`docs/screenshots`](docs/screenshots) — the six blocks at 1440×900, 390×844,
1920×1080 and 2560×1440, in Russian, the Knowledge Management page, and the pages (an AI employee, a case, the search)
in both languages; one contact sheet per size in [`docs/screenshots/sheets`](docs/screenshots/sheets).

## Product truth vs. website demo

- The interfaces in the AI Employees block and on each AI employee's page are illustrative (“Interface preview · sample
  data”): company and product names in them (Northwind Studio, Brightline) are fictional samples.
- The cases are situations, not customer stories: no customers, names, quotes or measured results are invented.
- The tools named are the connectors of the product registry.

## Code map

```
src/
  App.tsx                         the landing's deck
  i18n/lang.ts                    the language from the address, L(en, ru), links in the page's language, numbers
  components/
    Deck/ SlideController/        the deck: one gesture = one block (wheel/trackpad, keys, touch), deep links, fit-to-height
    Nav/                          the menu (TopNav for the decks), EN | RU (LangSwitch)
    Prompt/                       the one input bar: its demo (useDemo), “Try it yourself”, the visitor's own text
    EmployeeUI/                   an AI employee's piece of interface (its part of the department's, lit)
    Contact/                      “Write to us”: FormSubmit + the relay
    LightField/ ProgressBar/ Kit/ Element/ Brand/
  slides/
    Hero/ Context/ Employees/ Cases/ Pricing/ Final/   the landing's blocks (Context/Brain.tsx: the brain and its ways; Context/brain3d.ts: its 3D geometry)
    Department/panels/            the departments' interfaces (used by block 3 and the pages; the department blocks are hidden)
  km/                             AI Knowledge Management: its blocks, its reports in both languages
  pages/                          the pages: data.ts (routes and what each page needs), Pages.tsx, entry-server.tsx, main.tsx
  lib/search.ts                   the case search
  data/
    departments.ts registry.ts    the 100 AI employees (names, symbols, departments in both languages) and their product ids
    content/                      the content of the 100 and their cases (JSON, both languages)
    content.ts industries.ts      loaders and the industries
    pricing.ts slides.ts release.ts cases.ts
  config/links.ts                 where every button leads
api/contact.js                    the relay: “Write to us” → Telegram and email (Vercel Function)
pages/index.html                  the template of the pages
scripts/                          build-content, prerender, validate-*, simulate-user
```

## Design notes

- **Palette** follows the Nr artwork: electric violet → magenta → pink → orange on `#0B0A0F`; dark only. Each
  department takes its own colour along that gradient.
- **Type**: Geist (display & text) with JetBrains Mono for system labels. The logo is the two letters **Nr**.
- **Light field**: two anisotropic potentials (violet, orange) that orbit, rotate and stretch; the pages use a still
  glow of the same colours.
- **Motion**: the leaving block fades in ~0.3 s and the arriving one settles in ~0.7 s; headlines rise line by line;
  the chosen AI employee's interface enters in 3D. `prefers-reduced-motion` removes motion.
- **Accessibility**: inactive blocks are `inert`, block changes are announced, arrow keys move inside the table, all
  controls are keyboard reachable with visible focus, each page has its language in `<html lang>`.

## Versions and rollback

| Version | Commit | What it is |
|---|---|---|
| Before the 30.11 redesign | `795f08e` (`main`; local tag `checkpoint/before-redesign-2026-11-30`) | The landing and the Knowledge Management page in English only, Management with 1 · Km, FAQ, pricing Own model / Solo / Team up to 10 / Scale. |
| The 30.11 redesign | branch `claude/cool-carson-o7u53r` | EN \| RU, sizes for big screens, the AI Employees table, 1 000 cases and 100 AI-employee pages in both languages, workforce pricing, no FAQ, Write to us → Telegram and email. |

To go back after the redesign is merged: revert its merge commit on `main` (GitHub → the pull request → Revert), or
`git checkout 795f08e -- .` on a new branch and open a pull request. Every push to `main` redeploys the site.
