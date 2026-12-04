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
