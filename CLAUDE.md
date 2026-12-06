# Jordtjek – notes for Claude

Static one-page tool (`index.html`), Danish UI, for small-scale and new growers (grønt, frugt og bær).
Owner: Økohaven (okohaven.dk). Keep the tone plain Danish, no jargon, always "skøn – ikke garanti".

## Rules
- Never put the Datafordeler key in any committed file. Live site: key lives in the Cloudflare Worker (`worker/`).
  In a Claude session it is in the env var `DATAFORDELER_API_KEY`.
- No crop margins / dækningsbidrag in the public version: amounts are public support only.
- Never use the owner's address or CVR (or anyone's) as an example in the page, config or docs. The repo is public.
- Audience: all small-scale farming – vegetables, fruit, berries, nuts and animals on grass. Not a shop: no sales boxes.
- The tool is embedded on okohaven.dk/jordtjek with `embed.js` (shadow DOM, no iframe), so its text counts for
  okohaven.dk in search. Code must look things up via `$()` / `ROOT`, never `document.getElementById`.
- Design (chosen by the owner): white cards on a light green-grey background, green `--accent` with a carrot-orange
  highlight (`--carrot`), pill buttons, Archivo / IBM Plex Sans / IBM Plex Mono. The owner rejected an "old map /
  paper and ink" look as old-fashioned – keep it modern and light.
- Changes go on a branch with a pull request; `main` is what GitHub Pages serves.

## Yearly update (scheduled check: February, June, November)
1. **Rates** – `RATES` in `index.html`. Final rates for grundbetaling and bio-ordninger are published by SGAV
   in November (search sgav.dk for "tilskudssatserne for grundbetaling, bio-ordninger"). Pleje, permanent
   ekstensivering, skovrejsning and etableringsstøtte: their pages on lbst.dk / sgav.dk tilskudsguide.
2. **Map layers** – names end in a year (`Marker_2026`, `..._2026`). List what exists with
   `https://geodata.fvm.dk/geoserver/ows?service=WFS&version=2.0.0&request=GetCapabilities` and move to the
   new year when the layer is published (usually spring). Update `FIELDS_LAYER`, `BLOCKS_LAYER`, `LAYERS`, `CURRENT`,
   the "2026" texts in the page, and the header line "Satser for ansøgningsåret …". The PE reference map
   (`Referencekort_PE_2022_2024`) changes when the scheme's reference period changes.
3. **Scheme rules** – the questionnaire `QS` (section 3: each question's "Ja/Nej" text, requirements and links; map checks in `renderQuiz()`) and the proposal sums in `renderPlan()`
   (e.g. etableringsstøtte opening dates, the 2 ha minimum, VPP rules).
4. Test: `python3 -m http.server` + Playwright with a config that uses the key from the env var
   (see `tools/record.mjs`), with any farm address. Test both the page itself and `embed.js` inside another page.
5. Optional: refresh the Claude artifact demo – `node tools/record.mjs out/data.json "<addr>"...` then
   `python3 tools/build_artifact.py out/data.json out/artifact "<addr>"` and republish artifact LLcv2oE3ByNbXj1ZjKMJek.

## Data notes
- Permanent ekstensivering (2026 rules, SGAV guidance March 2026): rate depends on (a) the targeted area
  `Udpegningskort_Permanent_Ekstensivering_<year>` (`Sats_kode` 2 = høj: kulstofrig / vådområdepotentiale,
  1 = lav) and (b) the official reference map `Engangskompensation:Referencekort_PE_2022_2024` (`Arealtype`
  "Omdrift" = omdrift at least one year in 2022-24 → 82.500/59.500; "Permanent graes" → 35.500/27.000).
  Land not in the reference map can't apply. Check both layer names when the scheme is reopened.
- Address search: DAR `startsWith` is case-sensitive and returns max 100 rows incl. history, so the page searches
  the most specific prefix first ("Vej 12, 8000", "Vej 12,", "Vej 12") and capitalises words.
- Companies: only CVRs that farm fields on the property are shown; other businesses at the address are not.
- Datafordeler GraphQL v2: `https://graphql.datafordeler.dk/{DAR|MAT|CVR}/v2?apikey=…`; every query needs
  `virkningstid:`; results include history – keep rows with `registreringTil==null && virkningTil==null`.
- `geodata.fvm.dk` WFS answers in ISO-8859-1; bbox in lat,lon order for WFS 2.0.
- The per-field model was checked against a real 2026 payment letter: within ~3 %, the gap being
  omlægningstillæg, which the public maps don't show.
