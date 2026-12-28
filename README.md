# DorkHunt

I built DorkHunt because I was tired of keeping my dorks in random text files. It has dorks for Google, GitHub, Shodan, FOFA and urlscan.io, and scopes them to your target.

Live at [dorkhunt.netlify.app](https://dorkhunt.netlify.app).

![Home](public/homepage.png)

![Dork Search](public/dorksearch.png)

![Bug Bounty Dorks](public/bugbountydorks.png)

## What it does

- About 900 dorks with a category, a severity and the false positives to expect
- An archive of 17,000 more from public collections such as the Google Hacking Database, updated twice a week
- Loads the scope of public programs on HackerOne, Bugcrowd, Intigriti and YesWeHack, and leaves out-of-scope hosts out of the search
- Remembers which dorks you checked for each target
- Generates dorks from a description
- Exports to TXT and JSON

## Running it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/D1lie/DorkHunt.git
cd DorkHunt
npm install
npm run dev
```

Generating dorks needs an API key from [NVIDIA](https://build.nvidia.com) or another OpenAI-compatible service. Copy `.env.example` to `.env.local` and set `AI_API_KEY`. Everything else works without it.

## Adding dorks

Dorks are in `data/dorks/`, one per line:

```json
{"query":"site:{domain} ext:env","platform":"web","category":"Config Files","severity":"high","scope":"template"}
```

`scope` is what a target does to the dork:

| Scope | Use it for |
|---|---|
| `auto` | Most dorks. The target is added for you |
| `template` | Dorks with `{domain}`, `{org}` or `{keyword}` in them |
| `mention` | Dorks that search a third-party site, like Pastebin |
| `global` | Dorks that should never change |

Run `npm test` before you open a pull request. It checks syntax, categories and duplicates.

## The archive

A [GitHub Action](.github/workflows/update-archive.yml) downloads the collections every Monday and Thursday, drops duplicates and broken syntax, and commits what is new. It also updates the program scopes from [bounty-targets-data](https://github.com/arkadiyt/bounty-targets-data).

- Run it yourself with `npm run archive:update` and `npm run programs:update`
- To add a collection, list it in `lib/archive/sources.ts`, add a loader in `scripts/update-archive.ts` and put its licence in `data/archive/licenses/`
- To remove a dork for good, delete its line and add `{"platform":"web","query":"..."}` to `data/archive/blocked.json`

## About me

I'm alastor, a security researcher and bug hunter from India. If you have feedback or want to work on something together, find me on GitHub. If DorkHunt helped you find something, you can [buy me a coffee](https://buymeacoffee.com/d1lie).

## License

MIT. Archived dorks keep the licence of the collection they came from, and the GHDB file is GPL-2.0.

Only use this against targets you have permission to test.
