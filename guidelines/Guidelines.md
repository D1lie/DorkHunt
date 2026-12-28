# DorkHunt Guidelines

Hey, if you're reading this — welcome to the DorkHunt codebase. This file is here to help you (or future me) understand how things work and what to keep in mind when making changes.

---

## What is DorkHunt?

DorkHunt is a recon tool I built for bug hunters and security researchers. The idea is simple — instead of manually writing Google dorks every time, you get a curated list, an AI generator, and the ability to save and export your dorks for later use.

- Live site: https://dorkhunt.netlify.app
- GitHub: https://github.com/D1lie/DorkHunt
- Built with: Next.js 16, TypeScript, Tailwind CSS, any OpenAI-compatible AI API
- Still in progress — v1.0 is out but there's more coming

---

## General Rules

A few things I want to keep consistent across the project:

- Don't use absolute positioning unless there's a real reason for it. Flexbox and grid handle most things cleanly.
- Keep files small and focused. If a helper function or component is getting big, split it out.
- Refactor as you go — don't let things get messy.
- If something isn't broken, don't touch it. Especially the core dork logic and API routes.
- The dark hacker aesthetic is intentional. Green on black, monospace for dork text. Keep it that way.

---

## Responsive Design

The app needs to work well on phones too, not just desktops. Here's how I approach it:

- Mobile-first. Start small, then scale up with `sm:`, `md:`, `lg:` breakpoints.
- The navbar collapses into a hamburger menu on mobile. Desktop gets the full nav.
- Buttons stack vertically on small screens and go inline on larger ones.
- Dork cards stay in a single row layout — badge, dork text, action buttons — but the text wraps naturally on mobile.
- Touch targets should be at least 44px so things are actually tappable on a phone.
- Font sizes drop a bit on mobile (`text-xs` or `text-sm`) and go back to normal on desktop.

---

## Design Decisions

The look and feel is intentional — dark, terminal-like, green accents. Here's what drives it:

- Primary green: `hsl(142 76% 36%)`
- Background: near-black `hsl(120 10% 5%)`
- Cards sit on `hsl(120 10% 8%)` — just slightly lighter than the background
- Borders are subtle: `hsl(120 10% 20%)`
- Two fonts: Inter for UI text, JetBrains Mono for dork strings
- The `glow` class adds a green box-shadow — use it on primary CTAs and active states

For components, I'm using shadcn/ui. Don't reinvent the wheel — check `components/ui/` first before building something custom.

---

## How the API Works

There are four API routes:

- `/api/default-dorks` — the recon library from `data/dorks/`
- `/api/bug-bounty-dorks` — the program discovery list from `data/dorks/programs.json`
- `/api/archive` — the archive from `data/archive/`, which a GitHub Action updates twice a week
- `/api/programs` — public bug bounty scopes from `data/programs/`, updated by the same action
- `/api/generate-dorks` — asks the AI for custom dorks and drops any with invalid syntax

AI generation needs `AI_API_KEY` in your `.env.local`. Without it, everything else still works. Models get retired, so if generation starts failing, set `AI_MODEL` to a current one. See `.env.example`.

The AI only sees the description the user typed. The target domain stays in the browser, and the AI writes `{domain}` instead.

---

## What's Still Being Worked On

Next up:

- **Program workspaces** — import a program's scope, and track which dorks you've run
- **Collecting results** — run dorks through your own search API key and collect the results in one place
- **Monitoring** — get told about new results only

---

## Project Structure (quick reference)

```
app/
  page.tsx                  → Home / landing page
  dork-search/              → Main search + AI generation page
  archive/                  → Dorks from public collections
  feed.xml/                 → RSS with new archive dorks
  bug-bounty-dorks/         → Program discovery dorks
  docs/                     → Documentation
  api/                      → The four routes above

components/
  dork-list.tsx, dork-row.tsx → The dork list used on every dork page
  dork-search-sidebar.tsx   → Target, engine and category filters
  engine-select.tsx         → Web search engine picker
  export-buttons.tsx        → Copy all, TXT and JSON

hooks/
  use-dork-generator.ts     → AI generation state and rate limit countdown

lib/
  dorks/types.ts            → What a dork is. Start here
  dorks/target.ts           → Applies a target to a dork
  dorks/platforms.ts        → Search URLs and operator translation
  dorks/validate.ts         → Syntax checks for the library and AI output
  dorks/classify.ts         → Guesses platform and category for plain text
  dorks/categories.ts       → What each category finds, and its false positives
  archive/                  → Sources, parsing, cleaning and merging for the archive
  ai/                       → Providers, prompt, parsing and errors
  rate-limit.ts             → Limits for AI generation
  storage.ts                → Everything kept in localStorage

data/dorks/                 → The library, one file per platform
data/archive/               → Imported dorks, one file per collection. Do not edit by hand
scripts/update-archive.ts   → The archive import
scripts/update-programs.ts  → The program scope import
tests/                      → Run with npm test
```

---

## One Last Thing

This tool is strictly for **authorized security testing and research**. If you're using it, make sure you have permission to test whatever you're targeting. Don't be that person.
