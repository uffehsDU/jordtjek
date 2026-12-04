// Jordtjek settings for the live site.
// api: address of the small proxy that holds the Datafordeler key (see worker/README.md).
//      Leave it empty only for local testing: the page then asks for a key in the browser.
window.JORDTJEK_CONFIG = {
  api: "https://jordtjek-api.uffehs.workers.dev",
  examples: ["Mølgårdvej 28, 7173 Vonge", "Gl. Aalborgvej 40, 8830 Tjele"]
};
