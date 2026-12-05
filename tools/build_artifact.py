"""Builds a self-contained demo of Jordtjek for a Claude artifact.

The artifact viewer cannot call outside servers, so the demo answers the map server and
Datafordeler calls from a file of recorded responses (data.json, made by record.mjs).

    python3 tools/build_artifact.py <data.json> <out-dir> ["<address or CVR to show first>" ...]
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data, out, examples = sys.argv[1], sys.argv[2], sys.argv[3:]
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b)

rep('<link rel="stylesheet" href="lib/leaflet.css">',
    '<style>\n' + open(os.path.join(ROOT, 'lib/leaflet.css'), encoding='utf-8').read() + '\n</style>')
cfg = {"key": "snapshot", "tiles": False, "start": examples[0] if examples else "", "examples": examples}
rep('<script src="config.js"></script>', '''<script>
window.JORDTJEK_CONFIG = %s;
// The demo answers map server and Datafordeler calls from data.json, recorded ahead of time.
(()=>{
  const norm = (u,b) => u.replace(/[?&]apikey=[^&]*/i,"") + "|" + (b||"").replace(/\\d{4}-\\d\\d-\\d\\dT[\\d:.]+Z/g,"T");
  const real = window.fetch.bind(window);
  const cache = real("data.json").then(r=>r.json());
  window.fetch = async (u,o={}) => {
    u = String(u);
    if(!/geodata\\.fvm\\.dk|datafordeler\\.dk/.test(u)) return real(u,o);
    const t = (await cache)[norm(u,o.body)];
    if(t==null) throw new Error("ikke med i denne testudgave");
    return new Response(t,{headers:{"content-type":"application/json;charset=utf-8"}});
  };
})();
</script>''' % json.dumps(cfg, ensure_ascii=False))
rep('<p class="status" id="status" style="margin-top:10px">',
    '<p class="small muted" style="margin:10px 0 0">Testudgave med data hentet ' + "4. december 2026" + '. Kun de adresser, der er hentet til testen, virker.'
    ' Uden luftfoto i denne udgave.</p>\n  <p class="status" id="status" style="margin-top:10px">')

rep('<div class="layers noprint">', '<div class="layers noprint" style="display:none">')  # map layers need the live map server

os.makedirs(os.path.join(out, 'lib'), exist_ok=True)
for f in ('leaflet.js', 'turf.min.js', 'proj4.js'):
    shutil.copy(os.path.join(ROOT, 'lib', f), os.path.join(out, 'lib', f))
if os.path.abspath(data) != os.path.abspath(os.path.join(out, 'data.json')):
    shutil.copy(data, os.path.join(out, 'data.json'))
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', os.path.join(out, 'index.html'), len(s))
