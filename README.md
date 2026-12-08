# Kézjegy – kiáltvány a felelőtlenül generált tartalom ellen

> Az AI-é a sebesség. A tiéd a kézjegy.

Magyar nyelvű kiáltvány és útikalauz arról, hogyan dolgozzunk AI-jal úgy, hogy a figyelem emberi maradjon. Fejlesztőknek, tartalomgyártóknak, vezetőknek, mindenkinek.

[![Kézjegy: ember nézte át](badge.svg)](#)

## Mi van benne?

- **Öt mérleg:** az értékrend öt értékpárban
- **Tíz tétel, három felvonásban:** diagnózis, fogadalom, józanság
- **Útikalauz:** négy célcsoport, mindegyiknek hat konkrét tipp és egy „kerüld” lista
- **Eszközök:** figyelem-mérleg, küldés előtti ellenőrzőlista, kedves visszajelzés-sablonok
- **[`agents/KEZJEGY.md`](agents/KEZJEGY.md):** szabálycsomag kódoló ügynököknek (AGENTS.md, CLAUDE.md)
- **Jelvények** README-be és blogba: négy méret és elrendezés, sötét és világos színben, SVG-ben és PNG-ben

 
 
## Felépítés

```
index.html              az oldal
assets/style.css        stílus (világos és sötét téma)
assets/app.js           téma, fülek, mérleg, ellenőrzőlista, másolás
assets/favicon.svg      ikon
badge.svg               alapjelvény
badges/                 jelvényváltozatok (SVG és 2× PNG)
agents/KEZJEGY.md       ügynökszabályok
.github/ISSUE_TEMPLATE  aláírás-sablon
404.html, .nojekyll     GitHub Pages segédfájlok
```

Az oldal nem használ keretrendszert, sütit, követőkódot vagy külső betűtípust. Ha telepítve van az Inter betűtípus, azt használja, egyébként a rendszer betűtípusát.

Ha módosítod a `style.css`-t vagy az `app.js`-t, írd át a `?v=` értékét az `index.html`-ben. A GitHub Pages 10 percig gyorsítótárazza a fájlokat, és enélkül a látogatók böngészője az új oldalt a régi stíluslappal is összerakhatja.

## Forrás és licenc

A Kézjegy önálló magyar mű, amely a [No AI Slop: A Manifesto](https://gist.github.com/dexhorthy/4cc96f01be5b1208519e75dad250a948) gondolataira épül. Azt az AIE Code Summit 2026 előadói és résztvevői írták. Ez nem hivatalos fordítás, és nem áll kapcsolatban az eredeti szerzőkkel.

A szövegek licence [CC BY 4.0](LICENSE.md).

Az oldal AI segítségével készült, a tartalmát ember nézte át.
