# ÚDPO II - stránka pre študentov NHF (ZS 2026/2027)

Statická stránka, žiadny build nie je potrebný. Otvorí sa aj priamo z disku (index.html).

Obsah:
- index.html      úvod do predmetu (hodnotenie, harmonogram, ako prebieha cvičenie, odkazy na zákony)
- prednaska.html  prednáška 1 (24 slidov, ovládanie šípkami, tlačidlo "Všetky slidy" na tlač); prednaska2 až prednaska10.html ďalšie prednášky
- dppo.html       postup vyplnenia DPPO 2025 riadok po riadku + odkaz na formulár FS SR (rovnaký obsah ako karta Postup DPPO v appke, zdroj app-src/src/data/dppoSteps.js)
- tahak.html      ťahák: prečo vznikajú PP a OP, tabuľka prípadov s odkazmi na slov-lex, Advers riadok po riadku
- zadania.html    zadania Kaviareň a Advers (NHF verzia) + návod na aplikáciu
- zadania/*.csv   CSV zadaní a riešení (načítajú sa v appke cez Zadania alebo "CSV z internetu")
- app.html        IUP 2 NHF - zbuildovaná aplikácia (jeden súbor, funguje offline); kópia aj v app/index.html; karta Postup DPPO (app.html#dppo), karta Testovacia zóna (app.html#test) - prípady sú v app-src/src/data/scenarios.js
- KPMG-01-*.pdf, KPMG-02-*.pdf  prezentácie z prednášok KPMG (5. 11. a 12. 11. 2026), odkazy sú na index.html
- PR-07-NHF-zadanie.docx  zadanie 8 (JASPIS) - bez CSV, v tomto zadaní sa neúčtuje
- PR-08-NHF-zadanie.docx  zadanie 9 (JASPIS, DPH v praxi) - bez CSV; PR-10-*-import.xml sú hlavičky tlačív REGDPv24, DPHv25, KVDPHv25, SVDPHv20 na načítanie do formulárov finančnej správy
- prednaska9.html opakovanie pred 2. písomnou prácou (príklad RUBÍN s. r. o.); zadanie k nej: PR-09-NHF-zadanie.docx/.csv + PR-09-DPPO-2025-import.xml (Zadanie 10 - TOPÁS, zabudované aj v appke). Riešenie, riešenie XML a kľúč PR-09-NHF-kluc.json sú o priečinok vyššie a na web sa nedávajú, kým sa zadanie používa.
- prednaska10.html daň z príjmov firiem vo svete (modely, sadzby, minimálne dane, dáta z piatich krajín); zadanie k cvičeniu 10. 12.: PR-10-NHF-zadanie.docx/.csv + PR-10-NHF-DPPO-2025-import.xml (Zadanie 11 - ZAFÍR, zabudované aj v appke). Riešenie, riešenie XML a kľúč PR-10-NHF-kluc.json sú o priečinok vyššie a na web sa nedávajú, kým sa zadanie používa.
- Odovzdávanie: v appke tlačidlo Odovzdať (karta Denník) pošle XLSX z denníka + XML priznania na /api/odovzdat. Funkcie sú v api/ (odovzdat.js prijíma, odovzdane.js vydáva zoznam a súbory vyučujúcemu), ukladajú do Vercel Blob (private store). package.json v koreni je len kvôli závislosti @vercel/blob.
  Premenné prostredia vo Verceli: UCITEL_HESLO (povinné, aspoň 8 znakov), KOD_ODOVZDANIA (nepovinné - kód, ktorý študenti zadajú), ODOVZDAVANIE=0 (zatvorí odovzdávanie), BLOB_ACCESS=public (len ak je store verejný). Po zmene premennej treba Redeploy.
- ucitel.html     stránka vyučujúceho: po hesle načíta odovzdané riešenia, s kľúčom z disku ich vyhodnotí (riadky PP/OP, polia priznania), export hodnotenia do XLSX a všetkých súborov do ZIP; vie vyhodnotiť aj XLSX + XML zaslané e-mailom. Zdroj je v ucitel-src/ (node build_ucitel.mjs).
- *.csv v koreni  kópie zadaní na stiahnutie (GitHub web upload nezoberie priečinky, preto sú v koreni)
- app-src/        zdrojový kód aplikácie (Vite + React); npm install, npm run build -> dist/index.html, skopírovať do app/

Nasadenie na Vercel:
1. Tento priečinok nahrať na GitHub ako nový repozitár (napr. udpo-nhf). Priečinok app-src/node_modules nikdy nevznikne, ak sa build robí mimo neho; ak áno, pridať do .gitignore.
2. Vercel -> Add New Project -> Import z GitHubu -> Framework Preset: Other, Build Command prázdny, Output Directory prázdny (koreň).
3. Deploy. Adresa bude napr. https://udpo-nhf.vercel.app, appka na /app/, ťahák na /tahak.html.

Zmena v aplikácii: upraviť app-src/src/..., spustiť npm run build v app-src, skopírovať app-src/dist/index.html do app/index.html, push.
Nové zadanie: CSV do app-src/src/zadania/ + záznam v app-src/src/zadania/index.js (a kópia CSV do zadania/ pre stiahnutie).
