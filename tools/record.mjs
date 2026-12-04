// Records the live answers Jordtjek gets for a few addresses, for the artifact demo (build_artifact.py).
// Needs Playwright and the Datafordeler key in DATAFORDELER_API_KEY. The key is never written to the output.
//   node tools/record.mjs out/data.json "Mølgårdvej 28, 7173 Vonge" "Gl. Aalborgvej 40, 8830 Tjele"
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "fs"; import http from "http"; import path from "path"; import { fileURLToPath } from "url";
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [out, ...addresses] = process.argv.slice(2);
if(!out || !addresses.length || !process.env.DATAFORDELER_API_KEY) { console.error("usage: DATAFORDELER_API_KEY=... node tools/record.mjs out.json ADDRESS..."); process.exit(1); }
const cache = {};
const norm = (url, body) => url.replace(/[?&]apikey=[^&]*/i,"") + "|" + (body||"").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g,"T");
// Serve the repo, with a config that sends lookups straight to Datafordeleren with the key.
const srv = http.createServer((q,s)=>{
  const p = decodeURIComponent(q.url.split("?")[0]);
  if(p==="/config.js"){ s.writeHead(200,{"content-type":"application/javascript"}); return s.end(`window.JORDTJEK_CONFIG={key:${JSON.stringify(process.env.DATAFORDELER_API_KEY)},tiles:false};`); }
  fs.readFile(path.join(ROOT, p==="/"?"index.html":p),(e,b)=>{ if(e){ s.writeHead(404); return s.end(); } s.writeHead(200); s.end(b); });
}).listen(8766);
const browser = await chromium.launch(); const page = await browser.newPage();
await page.route(/fonts\.g|geoserver\/wms|arcgisonline/, r=>r.fulfill({status:204,body:""}));
await page.route(/geodata\.fvm\.dk\/geoserver\/ows|graphql\.datafordeler\.dk/, async r=>{
  const res = await r.fetch(); const buf = await res.body();
  const ct = res.headers()["content-type"]||"";
  const text = new TextDecoder(/8859-1/i.test(ct)?"windows-1252":"utf-8").decode(buf);
  if(res.status()===200) cache[norm(r.request().url(), r.request().postData())] = text;
  await r.fulfill({status:res.status(), headers:{"content-type":"application/json;charset=utf-8","access-control-allow-origin":"*"}, body:text});
});
await page.goto("http://localhost:8766/");
const done = re => page.waitForFunction(r=>new RegExp(r).test(document.getElementById("status").textContent), re, {timeout:300000});
for(const adr of addresses){
  await page.click("#clear"); await page.fill("#q", adr); await page.click("#goAdr");
  await done("tjekket|Kunne|ingen landbrugsjord|Fandt ikke"); console.log(adr, "|", await page.textContent("#sN"), await page.textContent("#sSup"));
  const cvrs = await page.$$eval("#addrInfo button[data-cvr]", bs=>bs.map(b=>b.dataset.cvr));
  for(const c of cvrs){ await page.click(`#addrInfo button[data-cvr="${c}"]`); await page.waitForTimeout(1500); await done("tjekket|Kunne|Ingen marker"); console.log("  CVR", c, await page.textContent("#sN"), await page.textContent("#sSup")); }
}
fs.writeFileSync(out, JSON.stringify(cache));
console.log(Object.keys(cache).length, "svar,", (JSON.stringify(cache).length/1024).toFixed(0), "KB");
await browser.close(); srv.close();
