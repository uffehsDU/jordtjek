# Jordtjek – notes for Claude

Static one-page tool (`index.html`), Danish UI, for small-scale and new growers (grønt, frugt og bær).
Owner: Økohaven (okohaven.dk). Keep the tone plain Danish, no jargon, always "skøn – ikke garanti".

## Rules
- Never put the Datafordeler key in any committed file. Live site: key lives in the Cloudflare Worker (`worker/`).
  In a Claude session it is in the env var `DATAFORDELER_API_KEY`.
- No crop margins / dækningsbidrag in the public version: amounts are public support only.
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
   the "2026" texts in the page, and the header line "Satser for ansøgningsåret …".
3. **Scheme rules** – requirement lists in `renderOptions()` and the plan notes in `renderPlan()`
   (e.g. etableringsstøtte opening dates, the 2 ha minimum, VPP rules).
4. Test: `python3 -m http.server` + Playwright with a config that uses the key from the env var
   (see `tools/record.mjs`), e.g. Mølgårdvej 28, 7173 Vonge (2026: 20 fields, 27.64 ha, ~107,400 kr/yr).
5. Optional: refresh the Claude artifact demo – `node tools/record.mjs out/data.json "<addr>"...` then
   `python3 tools/build_artifact.py out/data.json out/artifact` and republish artifact LLcv2oE3ByNbXj1ZjKMJek.

## Data notes
- Datafordeler GraphQL v2: `https://graphql.datafordeler.dk/{DAR|MAT|CVR}/v2?apikey=…`; every query needs
  `virkningstid:`; results include history – keep rows with `registreringTil==null && virkningTil==null`.
- `geodata.fvm.dk` WFS answers in ISO-8859-1; bbox in lat,lon order for WFS 2.0.
- Calibration: CVR 37193690 (32 fields, 38.04 ha) gives ~107,900 kr excl. pleje; the real 2026 letter was 110,880 kr
  (difference mostly omlægningstillæg, which the per-field model doesn't know).
