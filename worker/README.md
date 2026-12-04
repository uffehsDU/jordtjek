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

Optional: **Settings → Domains & Routes** can give it the address `api.jordtjek.okohaven.dk`
if okohaven.dk's DNS is on Cloudflare.

## Test

```bash
curl -s -X POST https://jordtjek-api.<your-name>.workers.dev/DAR \
  -H "Origin: https://jordtjek.okohaven.dk" -H "Content-Type: application/json" \
  -d '{"query":"{ DAR_Husnummer(first:1, virkningstid:\"2026-12-01T00:00:00Z\", where:{ adgangsadressebetegnelse:{startsWith:\"Mølgårdvej 28\"} }){ nodes { adgangsadressebetegnelse } } }"}'
```

Cloudflare's free plan allows 100,000 requests a day. One address lookup uses about 8.
