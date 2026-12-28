# DorkHunt 🔍

> Recon Intelligence for Bug Hunters & Security Researchers

Hey, so I built this thing called DorkHunt because I was tired of keeping my dorks in random text files scattered across my machine. If you do bug bounty or security research, you know the pain. This tool is basically my attempt to fix that.

---

## 📸 Screenshots

![Home Page](public/homepage.png)

![Dork Search](public/dorksearch.png)

![Bug Bounty Dorks](public/bugbountydorks.png)

---

## 🛑 Heads up about AI Generation

AI generation needs an API key. Everything else works without one. I'm just one person running this, so I can't foot the bill for everyone's API usage. Here's how to get it working:

- Grab an API key from [NVIDIA](https://build.nvidia.com), or any other OpenAI-compatible service, and drop it in your `.env.local`
- If you want to help keep the public instance alive with a donated key, hit me up — would genuinely appreciate it

---

## 🎯 What it does

- **Five platforms** — curated dorks for web search, GitHub code search, Shodan, FOFA and urlscan.io. Each one opens where it actually works
- **Dork archive** — 17,000+ more from seven public collections, including the Google Hacking Database and ProjectDiscovery. It checks them for new dorks twice a week
- **Program scopes** — pick from 670+ public programs on HackerOne, Bugcrowd, Intigriti and YesWeHack. Targets are filled in and out-of-scope hosts are left out of the search
- **Progress per target** — "Open next" walks you through the dorks and remembers what you checked
- **Beyond search engines** — one-click archived URLs, certificates and passive DNS for your target
- **Target scoping** — enter a domain and every dork is scoped with the right syntax: `site:`, your GitHub org, `hostname:`, `domain=` or `page.domain:`
- **Explained dorks** — every dork has a category, a severity, what it finds and which false positives to expect
- **AI generation** — describe what you're looking for and get dorks that are syntax-checked before you see them. Your target is never sent to the AI
- **Pick your engine** — Google, Bing, DuckDuckGo or Brave, with operators translated and a warning when an engine doesn't document one
- **Save & export** — save your favorites, or export to `.txt` or `.json` for your other tools

---

## 🛠️ Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Shadcn UI
- Any OpenAI-compatible AI API, with automatic fallback to a second model
- Vitest

---

## 🚀 Running it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/D1lie/DorkHunt.git
cd DorkHunt
npm install
```

Copy the env file and add your key:

```bash
cp .env.example .env.local
```

```env
AI_API_KEY=your_key_here
```

[.env.example](.env.example) lists the optional settings, like using a different model. The older `NVIDIA_API_KEY` names still work.

Then just run:

```bash
npm run dev
```

---

## ➕ Adding dorks

Dorks live in `data/dorks/`, one per line:

```json
{"query":"site:{domain} ext:env","platform":"web","category":"Config Files","severity":"high","scope":"template"}
```

`scope` decides what a target does to the dork:

| Scope | Use it for |
|---|---|
| `auto` | Most dorks. The target is added for you |
| `template` | Dorks with `{domain}`, `{org}` or `{keyword}` in them |
| `mention` | Dorks that search a third-party site, like Pastebin |
| `global` | Dorks that should never change |

Add a `description` when the category doesn't make it obvious what the dork finds. Then run `npm test`, which checks syntax, categories and duplicates.

---

## 🔄 The archive

[update-archive.yml](.github/workflows/update-archive.yml) runs every Monday and Thursday. It also refreshes the program scopes from [bounty-targets-data](https://github.com/arkadiyt/bounty-targets-data) (MIT). Each update is one production deploy, and on Netlify's free plan a daily one would use up the monthly credits and pause the site. It downloads each collection, cleans the dorks, drops duplicates and anything with broken syntax, and commits what is new. If the site deploys from `main`, that commit also publishes it. New dorks get a **New** badge and appear in the RSS feed at `/feed.xml`.

- Run it yourself: `npm run archive:update`
- Add a collection: list it in `lib/archive/sources.ts`, add a loader in `scripts/update-archive.ts`, and put its licence in `data/archive/licenses/`
- Remove a dork for good: delete its line, then add `{"platform":"web","query":"..."}` to `data/archive/blocked.json`

The archived dorks keep the licence of the collection they came from. The GHDB file is GPL-2.0. The rest of this project is MIT.

---

## 👨‍💻 About me

I'm alastor, a security researcher and bug hunter from India 🇮🇳. I spend most of my time doing web app pentesting, vulnerability research, and chasing bounties. Built this tool because I needed it, figured others might too.

If you want to collab, have feedback, or just want to talk shop — find me on GitHub.

---

## ☕ Buy me a coffee

If this tool helped you find something cool, I won't say no to a coffee.

<a href="https://buymeacoffee.com/d1lie" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png" alt="Buy Me A Coffee" style="height: 41px !important;width: 174px !important;box-shadow: 0px 3px 2px 0px rgba(190, 190, 190, 0.5) !important;-webkit-box-shadow: 0px 3px 2px 0px rgba(190, 190, 190, 0.5) !important;" ></a>

---

## ⚠️ Legal

This is for authorized security testing only. Only run these queries against targets you have permission to test. I'm not responsible for what you do with it — be ethical about it.

---

made with ❤️ by alastor
