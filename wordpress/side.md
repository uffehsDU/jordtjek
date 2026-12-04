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
