# Nasadenie 9. 12. 2026 - prednáška 10 a Zadanie 11 (ZAFÍR)

## 1. Nahrať na GitHub (repozitár AntonMarci77/udpo-nhf)

Všetky súbory z tohto priečinka okrem tohto návodu nahrajte do koreňa repozitára ako vždy (Add file -> Upload files): 17 súborov .html, README.md, PR-10-NHF-zadanie.csv, PR-10-NHF-zadanie.docx, PR-10-NHF-DPPO-2025-import.xml.

Priečinok api/ sa nemení, nič v ňom netreba robiť. Vo Verceli sa tiež nič nemení (úložisko, UCITEL_HESLO, prípadne KOD_ODOVZDANIA zostávajú). Ak je nastavené ODOVZDAVANIE=0, pred cvičením ho zrušte a dajte Redeploy.

## 2. Čo sa zmenilo

- prednaska10.html - nová prednáška: daň z príjmov firiem vo svete.
- app.html - v zozname Zadania pribudlo Zadanie 11 - ZAFÍR (kód PR-10-NHF); odovzdanie sa uloží do odovzdane/PR-10-NHF/.
- zadania.html, index.html - Zadanie 11, prednáška 10, riadok 12. týždňa v harmonograme.
- ucitel.html - predvolené zadanie PR-10-NHF.
- všetky ostatné .html - len odkaz na Prednášku 10 v hlavičke.

## 3. Overenie pred cvičením (5 minút)

1. https://udpo-nhf.vercel.app/api/odovzdat -> `"otvorene":true`.
2. app.html -> Zadania -> Zadanie 11 -> Odovzdať -> meno, cvičenie, priložiť PR-10-NHF-DPPO-2025-riesenie.xml -> Odoslať.
3. ucitel.html -> heslo -> Načítať zo servera -> kľúč PR-10-NHF-kluc.json (priečinok ÚDPO II NHF, na web sa nenahráva). Testovacie odovzdanie má mať 50 z 50 polí priznania; riadky denníka budú prázdne, ak ste v aplikácii PP a OP nevyplnili.

## 4. Na cvičení

- Kvíz: NHF-T10-slido-kviz.docx (opakovanie TOPÁS).
- Študenti: app.html -> Zadania -> Zadanie 11 - ZAFÍR; formulár DPPO 2025 + PR-10-NHF-DPPO-2025-import.xml; Odovzdať.
- Náhradná cesta pri výpadku: Stiahnuť súbory a e-mail; ucitel.html ich vyhodnotí cez „Súbory od študentov z disku“.
- Riešenie pre vás: PR-10-NHF-riesenie.docx, .csv a PR-10-NHF-DPPO-2025-riesenie.xml v priečinku ÚDPO II NHF.

## Čo sa odskúšalo a čo nie

Odskúšané: riešenie v aplikácii dáva základ dane 160 000 €, daň 26 250 € a daň na úhradu 2 250 €; automatická kontrola vyhodnotí vzorové riešenie na 15 z 15 úprav a 50 z 50 polí priznania; PR-10-NHF-DPPO-2025-riesenie.xml sa načíta do formulára finančnej správy DPPOv25 a kontrola formulára hlási len tú istú poznámku k počtu príloh ako pri riešení TOPÁS.
Neodskúšané: odoslanie z novej verzie app.html na ostrý Vercel - krok 3.2 je prvý ostrý test.
