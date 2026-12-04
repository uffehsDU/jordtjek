# Opsætning med Claude in Chrome

Tre opgaver, du kan give Claude in Chrome. Kopiér én prompt ad gangen ind i Claude in Chrome,
mens du er logget ind på den relevante side. Del A og C er nødvendige; B er valgfri.

Forudsætning: Jordtjek ligger på `https://uffehsdu.github.io/jordtjek/` (Claude Code gør det offentligt
og slår GitHub Pages til, når du siger god for det).

---

## A. Nøgle-proxy på Cloudflare (ca. 10 min)

Log ind på https://dash.cloudflare.com (opret en gratis konto først, hvis du ikke har en). Prompt:

````text
Please help me create a Cloudflare Worker in this Cloudflare account.

1. Go to Workers & Pages → Create → Create Worker. Name it "jordtjek-api" and click Deploy.
2. Click "Edit code". Replace ALL the code in worker.js with the code below, then click Deploy.
3. Go to the worker's Settings → Variables and secrets → Add. Type: Secret. Name: DF_KEY.
   STOP here and ask me to paste the value myself. Do not read, type, copy or repeat the key.
4. After I have saved it, tell me the worker's URL (it looks like https://jordtjek-api.<name>.workers.dev).
   Do not change any other settings in the account.

The code:

// Jordtjek proxy: passes the page's lookups on to Datafordeleren with the key added,
// so the key never reaches the browser. Only the few lookups Jordtjek uses are let through.
//
// Settings (Cloudflare dashboard → Worker → Settings → Variables):
//   DF_KEY           secret: the Datafordeler API key
//   ALLOWED_ORIGINS  optional, comma separated, e.g. "https://jordtjek.okohaven.dk,https://okohaven.dk"

const REGISTERS = new Set(["DAR", "MAT", "CVR"]);
const QUERIES = new Set([
  "DAR_Husnummer", "DAR_Adresse",
  "MAT_Jordstykke", "MAT_SamletFastEjendom",
  "CVR_Adressering", "CVR_Virksomhed", "CVR_Navn", "CVR_Branche",
]);
const DEFAULT_ORIGINS = "https://uffehsdu.github.io,https://jordtjek.okohaven.dk,https://okohaven.dk,https://www.okohaven.dk";

export default {
  async fetch(request, env) {
    const origins = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(",").map(s => s.trim());
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": origins.includes(origin) ? origin : origins[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    const reply = (status, body) => new Response(JSON.stringify(body), {status, headers: {...cors, "Content-Type": "application/json"}});

    if (request.method === "OPTIONS") return new Response(null, {status: 204, headers: cors});
    if (request.method !== "POST") return reply(405, {errors: [{message: "Kun POST"}]});
    if (!origins.includes(origin)) return reply(403, {errors: [{message: "Ukendt afsender"}]});

    const reg = new URL(request.url).pathname.replace(/^\/+|\/+$/g, "");
    if (!REGISTERS.has(reg)) return reply(404, {errors: [{message: "Ukendt register"}]});

    const text = await request.text();
    if (text.length > 4000) return reply(413, {errors: [{message: "For stor forespørgsel"}]});
    let query;
    try { query = JSON.parse(text).query; } catch { return reply(400, {errors: [{message: "Ugyldig forespørgsel"}]}); }
    if (typeof query !== "string") return reply(400, {errors: [{message: "Ugyldig forespørgsel"}]});
    // Every top-level lookup must be one Jordtjek uses, and belong to the register in the path.
    const roots = [...query.matchAll(/\b([A-Z]{3}_[A-Za-z]+)\s*\(/g)].map(m => m[1]);
    if (!roots.length || roots.some(r => !QUERIES.has(r) || !r.startsWith(reg + "_")) || /__schema|__type|mutation/i.test(query)) {
      return reply(400, {errors: [{message: "Forespørgslen er ikke tilladt"}]});
    }

    const upstream = await fetch(`https://graphql.datafordeler.dk/${reg}/v2?apikey=${encodeURIComponent(env.DF_KEY)}`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({query}),
    });
    const body = await upstream.text();
    return new Response(body, {status: upstream.status, headers: {...cors, "Content-Type": "application/json"}});
  },
};
````

Send derefter workerens adresse til Claude Code, så den bliver sat ind i `config.js`.

---

## B. (Valgfri) Adressen jordtjek.okohaven.dk hos Simply.com

Kun hvis du vil have en pænere adresse end `uffehsdu.github.io/jordtjek`. Log ind på Simply.com. Prompt:

````text
In this Simply.com control panel, open the DNS settings for the domain okohaven.dk and add ONE new record:
- Type: CNAME
- Name / host: jordtjek
- Value / target: uffehsdu.github.io.
- TTL: default
Before saving, show me the record and wait for my OK. Do not change or delete any existing records.
````

Sig til Claude Code, når det er gjort – så sættes domænet på GitHub Pages og HTTPS slås til.

---

## C. Siden okohaven.dk/jordtjek i WordPress

Log ind på WordPress-admin på okohaven.dk (som administrator – ellers fjerner WordPress scriptet). Prompt:

````text
In this WordPress admin, create a new PAGE (not a post) as a DRAFT. Do not publish it.

- Title: Jordtjek – hvad kan jorden give?
- Slug / permalink: jordtjek
- If the theme offers a full-width template, choose it.
- Content: three blocks in this order:
  1. A normal text/paragraph block group with "Blok 1" text below (keep headings, bold and the bullet list).
  2. A "Custom HTML" block with exactly the HTML code under "Blok 2" (copy it character for character).
  3. A normal text block group with the "Blok 3" text below.
- If Yoast SEO is installed: set the SEO title and meta description given below.
- Save as draft, open the preview, and tell me whether the Jordtjek tool shows inside the page.
Do not change any other pages, menus, plugins or settings.

# Siden på okohaven.dk/jordtjek

Opret en ny **side** i WordPress (Sider → Tilføj ny):

- **Titel:** Jordtjek – hvad kan jorden give?
- **Permalink / slug:** `jordtjek`
- **Skabelon:** fuld bredde, hvis temaet har den.
- **Yoast SEO-titel:** Jordtjek: Hvilken støtte kan jorden give? Gratis tjek af landbrugsjord | Økohaven
- **Yoast meta-beskrivelse:** Skriv adressen på en landejendom og se, hvilken offentlig støtte jorden kan give – især til grønt, frugt og bær. Gratis skøn for dig, der vil starte et lille landbrug.

Siden består af tre blokke: tekst, værktøjet (en **Brugerdefineret HTML**-blok) og tekst.

---

## Blok 1 – tekst (over værktøjet)

> **Drømmer du om at dyrke grønt, frugt eller bær?**
>
> Danmark skal producere mere af sin egen mad – og mange af de nye producenter starter i det små. Men hvad giver jorden egentlig, før der er solgt én kasse grøntsager?
>
> Med Jordtjek skriver du adressen på en landejendom eller et CVR-nummer og ser:
>
> - hvilke marker der hører til ejendommen, og hvad de bruges til i dag
> - hvilken offentlig støtte jorden får i dag
> - hvad den kunne give, hvis du dyrkede grønt, frugt og bær – økologisk eller ej
> - hvilke ordninger du kan søge, fra grundbetaling til etableringsstøtte for unge
>
> Klik marker til og fra, hvis du kun køber eller lejer en del af jorden.

## Blok 2 – Brugerdefineret HTML (værktøjet)

```html
<iframe id="jordtjek" src="https://uffehsdu.github.io/jordtjek/" title="Jordtjek"
  style="width:100%;border:0;min-height:1400px;display:block" loading="lazy"></iframe>
<script>
  // Jordtjek reports its height, so the page scrolls as one page.
  window.addEventListener("message", function (e) {
    if ((e.origin === "https://uffehsdu.github.io" || e.origin === "https://jordtjek.okohaven.dk") && e.data && e.data.jordtjekHeight) {
      document.getElementById("jordtjek").style.height = (e.data.jordtjekHeight + 20) + "px";
    }
  });
</script>
```

Værktøjet ligger på GitHub Pages (`https://uffehsdu.github.io/jordtjek/`). Får I senere adressen
`jordtjek.okohaven.dk` (se `CHROME.md`, del B), skift `src` til den.

## Blok 3 – tekst (under værktøjet)

> **Et skøn – ikke en garanti**
>
> Jordtjek bygger på offentlige kort og Landbrugsstyrelsens satser. Din egen støtte afhænger af, hvad du søger, hvordan du dyrker, og myndighedernes afgørelse. Brug tallene som udgangspunkt for en snak med sælger, bank eller konsulent – og få rådgivning, før du køber jord eller søger tilskud.
>
> **Ofte stillede spørgsmål**
>
> **Hvor stort skal et areal være for at få støtte?**
> Grundbetaling og de fleste arealordninger kræver mindst 2 ha på bedriften. Etableringsstøtte til unge afhænger ikke af arealet, men af arbejdstimer.
>
> **Får jeg mere støtte for frugt og bær?**
> Ja, hvis du dyrker økologisk: der er et frugt- og bærtillæg oven i den økologiske arealstøtte.
>
> **Gælder det også, hvis jeg lejer jorden?**
> De årlige ordninger kan søges af den, der dyrker jorden. Varige ændringer som skovrejsning kræver ejeren.
>
> **Hvor kommer tallene fra?**
> Kort og marker fra Landbrugsstyrelsen og Styrelsen for Grøn Arealomlægning og Vandmiljø, adresser og ejendomme fra Datafordeleren. Satserne opdateres hvert år, når de endelige satser kommer.
>
> *Skal du i gang? Se [frø, redskaber og kasser i butikken](https://okohaven.dk).*
````

Når kladden ser rigtig ud, kan du selv trykke Udgiv – og evt. tilføje siden i menuen.
