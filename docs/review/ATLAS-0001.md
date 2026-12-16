# ATLAS-0001 · Descend from Earth to Amboise in 1495

## Claim

[Issue ATLAS-0001](../issues/ATLAS-0001.json) was assigned to `main-thread` in the local `atlas-claims` ledger at `4baa1fc3c426f1b3de2a41494a7e2ac96d0842c0`. The proposed source is `history/amboise-1495` against `main`. The geographic bounds are 0.971° to 0.997° E and 47.404° to 47.422° N. Coverage begins on 1 October 1495 and ends immediately before 1 January 1496. The playable portion begins at 14:30. The town, its approaches and the Loire crossings are the local subject. The surrounding Earth provides context.

## Historical brief

Read [docs/research/amboise-1495.md](../research/amboise-1495.md) at this revision. The brief follows the port, streets and courts, then explains the population and survey controls. It distinguishes records from spatial interpretations and simulation. [Survey credits](../../public/survey/amboise/credits.md) identify the geographic transformations, source products and license.

| Evidence and key uncertainty | Implementation |
| --- | --- |
| RENUMAR account, fols. 32r–v and 5r–v. The first roll covers October to December. The receipt dates a letter, leaving actual payment dates uncertain. | `src/amboise/history.ts`, `notes.ts`, `scrub.ts` and `quarter.ts` |
| Gaugain, archaeological atlas, maps 2–4. Older and later fabric coexist on these plans. Use the surviving landmarks to orient the earlier layouts. | `src/amboise/plan.ts`, `layout.ts`, `royal.ts`, `chapels.ts` and `structures.ts` |
| Mission Val de Loire, pp. 3–6. A stone crossing and a timber crossing meet the island. Their exact spans and the 1495 shoreline are inferred. | `src/amboise/plan.ts`, `structures.ts`, `streets.ts` and `src/transport.ts` |
| Amboise heritage diagnosis, pp. 6 and 8. A market at Grand Carroir and a civic store near Rue Blésienne support local functions. Stall positions and lots are inferred. | `src/amboise/notes.ts`, `houses.ts` and `layout.ts` |
| Municipal church and gate histories. Distinguish the two churches. Both clock dates fall after the quarter. | `src/amboise/chapels.ts`, `royal.ts` and `craft.ts` |
| Fols. 57v–58r, 63r–v, 72v–73r, 78r, 80r, 85v, 89r–90r and 96r. Materials and trades are documented. The completion of the kitchen roof cannot establish the precise state of all the Sept Vertus. | `src/amboise/works.ts`, `provisions.ts`, `royal.ts`, `src/economy.ts` and `src/transport.ts` |
| Tours manuscript, c. 1490–1500, Bourdichon comparison, c. 1505–10, and regional timber house survey, p. 17. These serve as visual analogies. | `src/people.ts` supplies the existing articulated rig. The pilot uses its medieval European clothing, local names in `src/residents/names.ts` and new streets in `src/amboise/houses.ts`. |
| Société de l’histoire de France, Bulletin, p. 35 and the royal château history. The dauphin’s death belongs in the dated record. | `src/amboise/notes.ts` and `src/panels.ts` keep the court event separate from simulated family news. |

## Implementation and tests

- Native WebGPU and WGSL, zero runtime dependencies. WGS 84, the Lambert-93 grid, IGN data and local offsets in metres keep the street and orbit camera registered. The screen scale is at the focal plane. Background imagery and elevation products are modern.
- The opening has 2,000 residents, 429 home plots and 23 named sites. The 235-node network connects housing, workplaces, markets, water crossings and the eastern castle entrance. Trade and labor drive stone and timber stocks, wage payments, stacks and roof framing.
- The reconstruction remains within the first roll. The 92 daily checkpoints take 35,561,107 bytes. Only the opening and requested checkpoints are needed for a jump. Recent exact visits are cached. Coarse replay can differ from uninterrupted play.
- At the 31 December 14:30 checkpoint there are 2,042 living residents. The opening cohort and later additions account for 14 births, 36 newcomers and eight deaths. The works balance has fallen from 85,000 to about 33,811 internal units. These are model outcomes. The historical evidence does not specify them.
- [Running and testing](../../README.md) covers the local server, regeneration and test commands. The submission passed 40 Node tests, TypeScript and a production build. Both WebGPU suites ran in Edge on an NVIDIA Lovelace adapter. The earlier sandbox still opens using `?mode=sandbox`. Sandbox saves and historical saves use different database keys.
- [Development checks](ATLAS-0001/report.json) include round-trip travel, date changes, canceled scrubbing, the same resident, site links, save/restore, the end of the calendar and the separate sandbox. [Production measurements](ATLAS-0001/production.json) cover the full descent on a 1440 × 900 viewport. Median and 95th-percentile animation intervals were 7.6 and 8.2 ms in that run. One early test reached 43.7 ms. After preparing the first GPU passes during startup, the sample here reached 15.3 ms. Browser scheduling varies. Measurements cover animation callbacks, not physical scan-out.
- [Orbit](ATLAS-0001/earth.png) · [Town](ATLAS-0001/town.png) · [Street](ATLAS-0001/arrival.png) · [Narrow screen](ATLAS-0001/mobile.png) · [Dated records](ATLAS-0001/journal.png)

## Main-thread review

The main thread authored this pilot and will perform a separate pass on the exact revision. This is a self-review. The decision and evidence belong to the `atlas-claims` branch, separate from the source revision. Further commits invalidate the prior decision. Choosing another site or rolling out the research queue remains a later step.

## Revision after the first review

Manual inspection of `6dee12d1d2dd3292c3efd4da1207dfa8e026574c` found that the clickable marker intercepted wheel and drag gestures. The revised camera accepts gestures beginning on a marker and retains a stationary click for visiting the town. The browser suite tests all three interactions. A separate manual-route check reached the [rooftops](ATLAS-0001/rooftops.png), then a [moving resident](ATLAS-0001/close.png) about 2.75 m from the camera. Rotation from the marker and recentering also succeeded. These changes do not change the historical footprint, evidence or simulated state.
