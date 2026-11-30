# Content guide — the 100 AI employees and their 1 000 cases

The site shows 100 AI employees (elements 1–100, `src/data/departments.ts`) and ten use cases for each of them.
This guide is the contract for that content. `node scripts/validate-content.mjs <department>` checks it.

Files, one pair per department (`management`, `hr`, `marketing`, `smm`, `sales`, `support`, `analytics`, `design`,
`development`, `engineering`):

- `src/data/content/features/<department>.json` — the department's 10 AI employees, in order;
- `src/data/content/cases/<department>.json` — 100 cases, 10 per AI employee.

Both languages live in one object: `en` and `ru`. Russian is written for Russian readers, not translated word by word.

## Who reads this

The owner of a small or mid-size business, a head of sales, support or HR, a founder who does everything alone.
They came with a problem in their own words ("leads go cold after the demo", "we answer the same question 40 times a
day"). They search for it, find a case that looks like theirs, and see how it gets solved. Then they try it.

So every case is **a situation they recognise**, then **what the AI employee does, step by step**, then **what
changes for them**. Not a feature list. Not a customer story.

## The voice

- Plain, concrete, calm. Short sentences. Verbs. Nouns people can picture: an invoice, a Google Meet call, a Telegram
  chat with a client, a Kanban column, a pull request, a shift schedule.
- Name real tools — only those Neuronium connects (from the product registry): Gmail and other email, Google Calendar,
  Google Meet, Google Drive, Google Docs, Google Sheets, Google Tasks, Google Keep, Slack, Telegram, WhatsApp, VK and
  other social networks, the company website and its chat widget, web analytics, Apollo, LinkedIn (messages sent by a
  person), Stripe payments, job sites, the task tracker, databases and spreadsheets, GitHub and GitHub Actions, CI,
  cloud, virtual machines, DNS, Caddy, monitoring, storage, external APIs. "The CRM" or "the help desk" may be named in
  general words, never as a brand Neuronium does not connect.
- A person stays in control where it matters: the AI employee drafts, a person approves before money moves, a
  contract is signed or a message goes to a client for the first time. Say so when it is natural.
- Russian: живой деловой русский. «Менеджер», «заявка», «счёт», «созвон», «таблица», «чат с клиентом». No English
  calques («ассистировать», «имплементировать», «кастомер»), no bureaucratese («осуществляет», «производит
  анализ», «в рамках»). Product names stay in Latin script (Google Meet, Telegram, Neuronium).

## Never

- **No invented results.** No percentages anywhere, no "3× faster", no "saves 10 hours a week", no revenue claims. The
  outcome says what changes in the person's day, specifically, without a number.
- **No invented customers.** No company names, no people's names, no quotes, no testimonials. "A 12-person dental
  clinic", "the head of support at an online store" — yes. In an example request (`ask`) say "this client", "our
  biggest account", never a made-up brand.
- **No AI clichés.** The validator rejects: seamless, leverage, unlock, empower, revolutionize, cutting-edge, robust,
  harness, supercharge, effortless, elevate, streamline, synergy, holistic, transformative, delve, game-changer,
  "in today's fast-paced world", "save time", magic, world-class… and in Russian: бесшовный, революционный, раскрыть
  потенциал, инновационный, «в современном мире», «в эпоху», синергия, уникальный, волшебный, прорыв, «экономит
  время», «оптимизировать процессы», кардинально, по-настоящему. No exclamation marks.
- **No filler.** Every sentence carries a fact of the situation or an action. Delete "This helps the team…",
  "In order to…", «Это позволяет…», «Таким образом…».
- No repeated skeletons. Ten cases of one AI employee are ten different situations: different industries, company
  sizes, roles, channels, moments in the business. Do not start three titles the same way.

## Features — `features/<department>.json`

An array of the department's 10 AI employees, in the order of `departments.ts`:

```json
{
  "n": 1,
  "symbol": "Km",
  "en": {
    "name": "Knowledge Management",
    "line": "Answers from your Drive, mail and meetings — with the source of every fact.",
    "about": "Ask a question the way you would ask a colleague. It searches Google Drive, Gmail and past Google Meet notes, counts what needs counting and answers with a short report — each fact linked to where it came from.",
    "how": ["Ask in your own words", "It searches Drive, mail and meeting notes", "You get a short answer with its sources"],
    "asks": ["Why is the Q3 revenue goal at risk?", "What do we owe the contractor this month?", "Which pilots did we price above list?"],
    "tools": ["Google Drive", "Gmail", "Google Meet"]
  },
  "ru": {
    "name": "Управление знаниями",
    "line": "Ответы по вашим документам, почте и встречам — у каждого факта источник.",
    "about": "…",
    "how": ["…", "…", "…"],
    "asks": ["…", "…", "…"],
    "tools": ["Google Drive", "Gmail", "Google Meet"]
  }
}
```

- `en.name` stays exactly as in `departments.ts`. `ru.name` — a short Russian name a manager would use
  («Управление знаниями», «Протоколы встреч», «Поиск кандидатов»; established terms such as PRD, BRD, CI/CD stay).
- `line` — at most 100 characters: it sits on **two lines** under the title. One concrete promise, no adjectives.
- `about` — 2–3 sentences, at most 340 characters: what it does, with what, and where a person decides.
- `how` — exactly 3 steps, each at most 100 characters, imperative or present tense, in order.
- `asks` — exactly 3 requests a person would type into the bar, at most 80 characters, different from each other.
- `tools` — 1–6 tools from the list above that this AI employee really uses.

## Cases — `cases/<department>.json`

An array of 100 cases, 10 for each AI employee of the department:

```json
{
  "id": "km-renewal-call-history",
  "n": 1,
  "industry": "saas",
  "size": "mid",
  "en": {
    "title": "Account managers walk into renewal calls without the history",
    "who": "Account manager at a 60-person B2B software company",
    "problem": "Before every renewal the manager digs through Gmail, the CRM and old meeting notes to find what was promised a year ago. A discount or an open bug gets missed, and the client brings it up first.",
    "steps": [
      "Searches Drive, Gmail and past Google Meet notes for everything said to this client in the last 12 months",
      "Lists the promises, discounts and open tickets, each with a link to where it was said",
      "Puts a one-page brief into the calendar event an hour before the call"
    ],
    "outcome": "The manager opens the call with last year's promises and the open bug already on the table, before the client has to mention them.",
    "ask": "What did we promise this client at last year's renewal?",
    "tags": ["renewal", "account management", "client history", "meeting prep", "crm", "churn"]
  },
  "ru": {
    "title": "Менеджеры идут на продление договора, не зная истории клиента",
    "who": "Аккаунт-менеджер в B2B-компании на 60 человек",
    "problem": "Перед каждым продлением менеджер роется в почте, CRM и старых заметках со встреч, чтобы понять, что клиенту обещали год назад. Скидку или открытый баг упускают, и клиент вспоминает о них первым.",
    "steps": [
      "Ищет в Google Drive, почте и заметках встреч в Google Meet всё, что говорили клиенту за последние 12 месяцев",
      "Собирает обещания, скидки и открытые заявки — у каждого пункта ссылка на источник",
      "За час до созвона кладёт сводку на одну страницу в событие календаря"
    ],
    "outcome": "Менеджер начинает разговор с прошлогодних обещаний и открытого бага сам, клиенту не приходится о них напоминать.",
    "ask": "Что мы обещали этому клиенту при прошлом продлении?",
    "tags": ["продление договора", "аккаунт-менеджмент", "история клиента", "подготовка к встрече", "crm", "отток"]
  }
}
```

- `id` — lowercase kebab-case, starts with the AI employee's symbol in lowercase and a dash (`km-`, `sq-`, `prd-`),
  2–10 words, at most 64 characters, unique across all departments.
- `n` — the AI employee's element number. Ten cases for each `n` of the department.
- `industry` — one of: `saas`, `ecommerce`, `retail`, `agency`, `consulting`, `finance`, `healthcare`, `education`,
  `manufacturing`, `logistics`, `realestate`, `hospitality`, `legal`, `media`, `recruiting`, `services` (local services:
  salons, fitness, repair, cleaning). A department's 100 cases cover at least 8 of them; one AI employee's 10 cases
  cover at least 5.
- `size` — `solo` (one person), `small` (2–20), `mid` (21–250), `large` (250+). Mix them.
- `title` — at most 76 characters: the problem as the person would say it. No full stop.
- `who` — at most 70 characters: the role and the business, no names.
- `problem` — at most 270 characters, 1–2 sentences: what happens today and what it costs them (in words).
- `steps` — exactly 3, each at most 160 characters: what the AI employee does, in order, naming data and tools. The
  subject is the AI employee, so start with the verb ("Reads…", «Собирает…»). One step may hand work to another AI
  employee by its name ("hands the action items to Task Management").
- `outcome` — at most 210 characters: what changes for this person, concretely. No numbers.
- `ask` — at most 110 characters: what they would type into Neuronium for this case.
- `tags` — 5–8 lowercase search words and phrases the person might type, including synonyms and slang
  ("cold leads", "no reply", «клиенты пропадают»).

The `en` and `ru` versions tell the same case; each reads as if written in its own language first.
