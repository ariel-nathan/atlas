## Claim

Closes #27. I authored [CORE-GAZETTEER](https://github.com/ariel-nathan/atlas/blob/core/gazetteer/docs/issues/CORE-GAZETTEER.json) as the `gazetteer` agent on `core/gazetteer`. This shared index covers the December 2026 Jerusalem view. The assignment owns navigation data and has no geographic claim in the ledger.

## Historical brief

[docs/research/core-gazetteer.md](https://github.com/ariel-nathan/atlas/blob/core/gazetteer/docs/research/core-gazetteer.md) links each of the twenty stop IDs to its coordinates, dated evidence and public note. The National Library stop uses the post-move position. Its October 2023 opening followed the September transfer. At the First Station, 1892 marks the first train and 2013 the reuse of the terminus. Two 2001 Riwaq surveys describe older courtyard and vaulted buildings without projecting them across today's neighbourhoods.

Most positions use Wikidata P625, with revision links in the brief. Two dated camera locations place the zoo view closer to the exhibits than the general site record. The Arabic park guide distinguishes Ein Farah from another spring linked in Wikidata. The Upper Wadi Qelt view uses a nearby documented landmark to frame the gorge. These are approximate camera targets. The index makes no claim about current access, service or visibility.

## Implementation and tests

`src/jerusalem/places.ts` exports English, Hebrew and Arabic labels, short English observations, WGS 84 coordinates and initial camera ranges and angles. The structured data sources and licences are documented in the brief. The index takes 5,552 bytes as compact UTF-8 JSON. It adds no runtime dependency, scenery, simulation changes or effect on Amboise.

- `node --test tests/jerusalem-gazetteer.test.mjs` passed 3 of 3. Each source conversion, label set and orbit fits the checks. Even the widest extent leaves over 500 m to the square's edge under conservative local distance estimates.
- `node --test tests/*.test.mjs` passed 43 of 43 on Node 26.13.0.
- TypeScript 7.0.2 passed a full `tsc --noEmit` check with `--typeRoots` pointing to the existing Atlas dependencies.

## Main-thread review

The lead will review the exact submitted commit. The consuming camera and search interface live outside this branch. Mixed-direction display, actual sight lines and browser performance remain for the integrated review.
