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
      fetch(base + "index.html").then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }),
      fetch(base + "lib/leaflet.css").then(r => r.text()),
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
    // If the page already has a "Jordtjek" title, don't repeat the tool's big heading.
    if ([...document.querySelectorAll("h1")].some(h => /jordtjek/i.test(h.textContent))) {
      const brand = root.querySelector(".brand"); if (brand) brand.style.display = "none";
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
