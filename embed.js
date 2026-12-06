// Shows Jordtjek directly inside another page (okohaven.dk/jordtjek), without an iframe.
// Use:  <div id="jordtjek"></div><script src="https://uffehsdu.github.io/jordtjek/embed.js" defer></script>
// The tool lives in a shadow root, so the website's theme can't change its look and the tool can't
// change the website's. Its text is part of the page, so search engines see it on okohaven.dk.
(async () => {
  const me = document.currentScript || document.querySelector('script[src*="jordtjek"][src$="embed.js"]');
  const base = new URL(".", me.src).href;
  let host = document.getElementById("jordtjek");
  if (!host) { host = document.createElement("div"); host.id = "jordtjek"; me.parentNode.insertBefore(host, me); }
  if (host.shadowRoot) return; // already loaded

  try {
    const [page, leafletCss] = await Promise.all([
      fetch(base + "index.html", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }),
      fetch(base + "lib/leaflet.css", { cache: "no-cache" }).then(r => r.text()),
    ]);
    const doc = new DOMParser().parseFromString(page, "text/html");

    // Fonts must be declared on the page itself; a shadow root can't load them.
    for (const l of doc.querySelectorAll('link[href*="fonts.googleapis"]')) {
      if (!document.querySelector(`link[href="${l.getAttribute("href")}"]`)) document.head.appendChild(l.cloneNode());
    }

    const root = host.attachShadow({mode: "open"});
    const styles = [...doc.querySelectorAll("style")].map(s => s.textContent).join("\n");
    const scripts = [...doc.querySelectorAll("script")];
    scripts.forEach(s => s.remove());
    root.innerHTML = `<style>:host{all:initial;display:block}\n${leafletCss}\n${styles}\n.jt{padding:0;background:transparent}</style>` +
      `<div class="jt">${doc.body.innerHTML}</div>`;
    window.JORDTJEK_ROOT = root;
    // If the page already has a "Jordtjek" title (the page's h1, which search engines read), give it the
    // tool's logo look and hide the tool's own copy, so the name shows once. The h1 keeps its text.
    const h1 = [...document.querySelectorAll("h1")].find(h => /jordtjek/i.test(h.textContent));
    if (h1) {
      const brand = root.querySelector(".brand"); if (brand) brand.style.display = "none";
      styleTitle(h1);
    }

    // Run the tool's scripts in order: config, libraries, then the app.
    for (const s of scripts) {
      await new Promise((resolve, reject) => {
        const el = document.createElement("script");
        if (s.getAttribute("src")) { el.src = new URL(s.getAttribute("src"), base).href; el.onload = resolve; el.onerror = reject; }
        // Inside its own function, so names like $ can't clash with the website's scripts.
        else { el.textContent = "(function(){\n" + s.textContent + "\n})();"; }
        document.head.appendChild(el);
        if (!s.getAttribute("src")) resolve();
      });
    }
  } catch (e) {
    host.innerHTML = `<p>Jordtjek kunne ikke indlæses lige nu. Prøv igen senere, eller åbn
      <a href="${base}">Jordtjek direkte</a>.</p>`;
    console.error("Jordtjek:", e);
  }
})();

// "Jordtjek – hvad kan jorden give?" -> big "Jord" + green "tjek", with the rest as a grey tagline.
// Inline styles, so they win over the website's theme. The dash stays in the text for search engines.
function styleTitle(h1) {
  const m = h1.textContent.trim().match(/^jordtjek\s*[–—:-]?\s*(.*)$/i);
  if (!m) return;
  const rest = m[1] ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : "";
  const hidden = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
  h1.innerHTML =
    `<span style="font-family:Archivo,system-ui,sans-serif;font-weight:800;font-size:clamp(2.2rem,5vw,3.2rem);line-height:1;letter-spacing:-.02em;color:#17251c">Jord<span style="color:#1f7a4d">tjek</span></span>` +
    (rest ? `<span style="${hidden}"> – </span><span style="font-family:Archivo,system-ui,sans-serif;font-weight:700;font-size:clamp(1.1rem,2.4vw,1.5rem);color:#5b6a60;letter-spacing:normal;text-transform:none">${rest.replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</span>` : "");
  Object.assign(h1.style, {display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 14px", textTransform: "none", margin: h1.style.margin || ""});
}
