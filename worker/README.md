# Jordtjek proxy (Cloudflare Worker)

The page looks up addresses, cadastral parcels and companies at Datafordeleren.
Datafordeleren needs a key, and a key in a public page can be copied, so the page
sends its lookups here instead. The worker adds the key and only lets through the
lookups Jordtjek uses.

## Set up (once, about 10 minutes)

1. Create a free account at <https://dash.cloudflare.com>.
2. **Workers & Pages → Create → Create Worker.** Name it `jordtjek-api` and deploy the starter.
3. **Edit code:** replace everything with the contents of `worker.js`, then **Deploy**.
4. **Settings → Variables and secrets → Add:**
   - `DF_KEY`, type **Secret**: the Datafordeler API key.
5. Copy the worker's address, e.g. `https://jordtjek-api.<your-name>.workers.dev`.
6. Put it in `config.js` in this repo: `api: "https://jordtjek-api.<your-name>.workers.dev"`.

## Update the code

When `worker.js` changes: open the worker → **Edit code**, replace everything with the new `worker.js`, **Deploy**.
The key (`DF_KEY`) stays where it is.

## What the worker allows

Only the eight lookups the page makes, each matched against a fixed template (same lookup, same filter,
same fields, at most 100 rows). An address search must contain a house number. Anything else gets
"Forespørgslen er ikke tilladt". The templates are in `TEMPLATES` in `worker.js`: if the page's queries change,
change them there too.

## Rate limiting

Browsers always send an `Origin` header, so other websites can't use the worker, but a script can fake it.
The rate limit is what stops a script from using the key heavily:

- **Built in, no setup:** each worker instance allows 60 lookups a minute per IP address. Cloudflare runs
  several instances, so this only stops a single client hammering it.
- **Recommended: Cloudflare's rate limit binding** – one shared count per IP across all instances.
  It is configured in `wrangler.toml` (binding `LIMITER`, 60 a minute). Deploy with Wrangler once:
  ```bash
  cd worker && npx wrangler login && npx wrangler deploy
  ```
  Then check that the key is still set under Settings → Variables and secrets. The code uses the binding
  automatically when it is there.
- **Also worth doing:**
  - Use a Datafordeler key made only for Jordtjek, so it can be replaced without affecting anything else.
  - In the Cloudflare dashboard, look at the worker's **Metrics** now and then. A normal day is a few hundred
    requests; thousands from one place means someone is scraping.
  - If okohaven.dk's DNS ever moves to Cloudflare, give the worker an address on that domain and add a
    WAF rate limiting rule as well.

Optional: **Settings → Domains & Routes** can give it the address `api.jordtjek.okohaven.dk`
if okohaven.dk's DNS is on Cloudflare.

## Test

```bash
curl -s -X POST https://jordtjek-api.uffehs.workers.dev/DAR \
  -H "Origin: https://uffehsdu.github.io" -H "Content-Type: application/json" \
  -d '{"query":"{ DAR_Husnummer(first:100, virkningstid:\"2026-12-01T00:00:00Z\", where:{ adgangsadressebetegnelse:{startsWith:\"<vejnavn og husnummer>\"} }){ nodes { id_lokalId adgangsadressebetegnelse jordstykke registreringTil virkningTil } } }"}'
```

Cloudflare's free plan allows 100,000 requests a day. One address lookup uses about 8.
