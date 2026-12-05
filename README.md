# Jordtjek

**Hvad kan jorden give?** Skriv adressen på en landejendom eller et CVR-nummer og se, hvilken
offentlig støtte jorden kan give – især hvis man vil dyrke grønt, frugt og bær.
Et gratis værktøj fra [Økohaven](https://okohaven.dk) til folk, der vil starte et lille landbrug. Beta.

Jordtjek giver et skøn, ikke en garanti. Det er et udgangspunkt for en snak med sælger, bank eller konsulent.

## How it fits together

| Part | Where | What |
|---|---|---|
| The tool | `index.html` (+ `config.js`, `lib/`), served by GitHub Pages at `uffehsdu.github.io/jordtjek` (later `jordtjek.okohaven.dk`) | One static page. No build step. |
| Key proxy | `worker/` – a Cloudflare Worker | Holds the Datafordeler key so it never reaches the browser |
| Page on the shop | `okohaven.dk/jordtjek` – a WordPress page, text in `wordpress/side.md` | Only the tool, shown in the page with `embed.js` (no iframe), so its text counts for okohaven.dk |
| Demo | `tools/build_artifact.py` | Builds an offline version with recorded data for a Claude artifact |

Data: field maps and theme layers from Landbrugsstyrelsen/SGAV (`geodata.fvm.dk`, open, no key);
addresses, parcels, properties and companies from Datafordeleren (`graphql.datafordeler.dk`, key in the proxy).

## Going live – steps

1. **Proxy:** follow `worker/README.md`, then put the worker's address in `config.js`.
2. **GitHub Pages:** the repo must be public on a free GitHub plan (it holds no secrets).
   Settings → Pages → Deploy from branch → `main`, folder `/`.
3. **Domain (optional):** at Simply.com (okohaven.dk's host) add a CNAME record `jordtjek` → `uffehsdu.github.io`.
   Then Settings → Pages → Custom domain → `jordtjek.okohaven.dk` and tick *Enforce HTTPS*.
4. **WordPress page:** create `okohaven.dk/jordtjek` from `wordpress/side.md`.

Step-by-step prompts for doing 1, 3 and 4 with Claude in Chrome: `CHROME.md`.

## Run locally

Any static server works, e.g. `python3 -m http.server` in this folder. With `api` empty in
`config.js` the page asks for a Datafordeler key and keeps it in the browser only.

## Yearly update

See `CLAUDE.md`. In short: rates in `RATES`, layer names with year suffixes in `LAYERS`,
`CURRENT`, `FIELDS_LAYER` and `BLOCKS_LAYER`, and the scheme texts in `renderOptions()`.
