# Working on DorkHunt

## Rules

- The dark hacker look is intentional: green on near-black, monospace for dorks. Keep it that way.
- Check `components/ui/` before writing a new component.
- It has to work at 375px wide. Buttons people tap should be about 44px on a phone.
- The target domain stays in the browser. The model only gets the description and writes `{domain}` instead.
- Do not edit `data/archive/` or `data/programs/programs.json` by hand. The scripts write them.

## Where things are

```
app/                    pages and API routes
components/             dork-list and dork-row are used on every dork page
hooks/                  loading and generating dorks
lib/dorks/types.ts      what a dork is, start here
lib/dorks/target.ts     applies a target to a dork
lib/dorks/platforms.ts  search URLs and operators
lib/dorks/validate.ts   syntax checks
lib/ai/                 providers, prompt and parsing
lib/archive/            importing and cleaning the collections
lib/programs/           program scopes
lib/storage.ts          everything kept in localStorage
data/dorks/             the library, one file per platform
scripts/                archive and program updates
```

## Before you push

```bash
npm test
npm run lint
npm run typecheck
```

If generating dorks stops working, the model was probably retired. Set `AI_MODEL` to a current one, see `.env.example`.

## Ideas

- Run dorks through your own search API key and collect the results
- Get told only about new results
