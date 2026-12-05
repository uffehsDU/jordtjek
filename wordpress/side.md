# Siden på okohaven.dk/jordtjek

Siden indeholder **kun værktøjet** – al tekst ligger i Jordtjek selv. Den vises direkte i siden
(ikke i en ramme), så søgemaskiner læser teksten som en del af okohaven.dk/jordtjek.

- **Titel:** Jordtjek – hvad kan jorden give?
- **Slug:** `jordtjek`
- **Skabelon:** fuld bredde, hvis temaet har den. **Behold sidens titel** (h1) – den er godt for søgemaskiner.
  Jordtjek giver den automatisk samme udseende som logoet ("Jord**tjek**" + "Hvad kan jorden give?") og skjuler sin egen kopi.
- **Yoast SEO-titel:** Jordtjek: Hvilken støtte kan jorden give et lille landbrug? | Økohaven
- **Yoast meta-beskrivelse:** Skriv adressen på en landejendom og se, hvilken offentlig støtte jorden potentielt kan give et lille landbrug – med grøntsager, frugt og bær, dyr på græs eller det hele. Gratis skøn fra Økohaven.

## Indhold: én blok af typen "Brugerdefineret HTML"

```html
<div id="jordtjek"></div>
<script src="https://uffehsdu.github.io/jordtjek/embed.js" defer></script>
```

Det er det hele. Når Jordtjek opdateres på GitHub, opdateres siden af sig selv (inden for ca. 10 minutter).
Et link som `https://okohaven.dk/jordtjek/?q=<adresse>` åbner direkte på en adresse.

Siden skal gemmes af en administrator – ellers fjerner WordPress `<script>`-linjen.
