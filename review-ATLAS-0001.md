# ATLAS-0001 · Main-thread review of Amboise

Reviewed 16 December 2026 by the main thread, which also authored the pilot. This is an explicit self-review. The review covers one historical settlement in the interval 1 October to 31 December 1495.

| Item | Revision |
| --- | --- |
| Base, `main` | `9149d36090b1caa7b0e9c2e6520c3dfdf4a1d65c` |
| Submission, `history/amboise-1495` | `cbdb23fd20f58e496caa4ad77109a5fba7dddfbd` |
| Ledger assignment | `4baa1fc3c426f1b3de2a41494a7e2ac96d0842c0` |
| First review claim | `100ff92a54d4666e4fe2a930aa62cad2064f78f0` |
| Review of current head | `aab5664476518991cc149f4850a7e6f19092a66c` |

## Evidence

I checked the historical brief against the cited edition, local scholarship, later plans, heritage inventories and geographic data. The brief is `docs/research/amboise-1495.md` at the submitted commit. It contains 52 external references to 33 distinct resources when page fragments are ignored. Counts alone do not establish the strength of the evidence.

1. **Place and dates.** The [University of Tours edition](https://renumar.univ-tours.fr/publication/le-compte-de-construction-du-chateau-damboise-1495-1496/) and the [first roll](https://renumar.univ-tours.fr/xtf/view?docId=tei/TIPO636074.xml&doc.view=content&chunk.id=n1&toc.depth=1&brand=default&anchor.id=0) establish the quarter. The expenditure section starts on fol. 32r and the month list is on 32v. I checked the transcription of the letter dated 13 November against the receipts on fols. 5r–v. The simulation’s opening balance uses fictional units.
2. **Works and transport.** I checked the cited stone suppliers, the barge loads, bricks at the port and the cartage section in the RENUMAR transcriptions. The [stonecutting entries](https://renumar.univ-tours.fr/xtf/view?docId=tei/TIPO636315.xml&doc.view=content&chunk.id=n1&toc.depth=1&brand=default&anchor.id=0) support the garden pillar in October and the sixteen ribs in November. I checked the 1 October to 12 November work interval for Plomyon on fol. 80r and December fuel for thawing vault stone on [fol. 85v](https://renumar.univ-tours.fr/xtf/view?docId=tei/TIPO636318.xml&doc.view=content&chunk.id=n1&toc.depth=1&brand=default&anchor.id=0). The household simulation does not identify any of its workers as those craftsmen. Later entries for workspaces on fols. 147r and 226v are used as inferences for this quarter.
3. **Topography.** I compared [Gaugain’s maps 2–4](https://a2t.univ-tours.fr/pdf/RACF_suppl53_AAT-203.pdf#page=4), the [Loire study](https://archive.valdeloire.org/content/download/42110/1002968/file/Dossier_documentaire_2.pdf#page=3), surviving anchors and the plan used in the simulation. The two materials and the offset across the island are defensible. Exact spans, wall lines, shoreline and individual property divisions are uncertain. The Grand Carroir anchor is within 11 m of the present place-name point. I replaced an archived municipal link and checked pp. 6 and 8 of the [current heritage diagnosis](https://data.geopf.fr/annexes/gpu/documents/DU_200043065/a7a0ce0474edb440c8543776f58e16bd/200043065_info_surf_99_00_1_20260721_AVAP_diag_rapport.pdf#page=8). [Demoen, p. 470 and note 1](https://www.applis.univ-tours.fr/theses/2024/124206_DEMOEN_2024_archivage.pdf#page=471) also discusses the town house and storage, drawing on earlier scholarship.
4. **Chronology.** I checked the separate names of the two churches, the Saint-Hubert date, construction at the Minimes and the two conflicting first-clock dates. Both [the municipal inventory](https://www.ville-amboise.fr/88/monuments-a-visiter.htm) and the [dedicated tower record](https://www.ville-amboise.fr/469/tour-de-l-horloge.htm) exclude a clock in 1495. The exposed framing reflects the uncertainty over roofing. The period does not justify a finished later complex. The journal’s 16 December entry agrees with the [Bulletin, p. 35](https://upload.wikimedia.org/wikipedia/commons/9/9c/Bulletin_de_la_Soci%C3%A9t%C3%A9_de_l%27histoire_de_France_%28IA_BulletinDeLaSocieteDeLHistoireDeFrance1853%29.pdf#page=47) and the [château’s account of the place](https://www.chateau-amboise.com/lhistoire-du-chateau/).
5. **Appearance.** I checked the timber-house guide at p. 17, the Tours manuscript catalog and Beaux-Arts de Paris Mn.mas 92. The IRHT catalog sometimes returned a temporary service page. Its indexed entry and the [Ministry of Culture record for the companion image](https://pop.culture.gouv.fr/notice/enluminures/INI-D-105539) support a date around 1505–10. The later image helps with clothing comparisons. The costume of any individual in 1495 remains speculative.

## Code

I reviewed the implementation and revised diff, checked the 175 submitted paths against the Git blobs, checked all 32 local Markdown link targets, and ran the tests against the exact branch tip. The code uses native WebGPU, WGSL and browser workers. No runtime rendering packages are declared. The data submission includes the survey products, manifest, imagery and font credits, compilation scripts, daily snapshots, brief pages, screenshots and test records. The image and font credits for the original sandbox are in the base commit.

| Check | Outcome |
| --- | --- |
| `git diff --check main HEAD`, source integrity, TypeScript and Vite | Passed. No unstaged or untracked project changes at verification. |
| `npm test` | 40 passed, zero failures. Includes racing claims, geographic overlap, exact-revision receipts, calendar boundaries, 92 snapshots, kin, inventories and material conservation. |
| Physical scale | 512 ranges from 2.75 m to 28,000 km. WGS 84 and survey projection agree within the test tolerance. Independent control distances from the grid origin are 133.26 m for Saint-Hubert and 215.24 m for the Minimes. All lot corners and crossing endpoints fall inside the claim. |
| `npm run test:production` | Passed in headless Edge 159, 1440 × 900, NVIDIA Lovelace. 1,666 sampled callbacks over 12.596 s. Median 7.6 ms, 95th percentile 8.2 ms, maximum 15.2 ms. The scale bar traversed 1,000 km to 0.5 m. No return to the boot screen. Manual takeover and the 390 × 844 layout passed. |
| `npm run test:browser` | Passed. Orbit and return took about 3.1 seconds each. Four date jumps took 24, 33, 35 and 11 ms. I checked resident selection, family, canceled preview, the same individual on return, construction stocks, save and load, dated sources, the calendar stop and the separate sandbox. No recorded browser or WebGPU errors. |
| First review finding | Scrolling on the marker blocked zoom at `6dee12d1d2dd3292c3efd4da1207dfa8e026574c`. I retained the finding in the submission and claimed the replacement head after the earlier one went stale. The new code sends the gesture to the camera while preserving a stationary click. The revised checks cover zoom, drag, recentering and ordinary selection. |
| Manual input at the new revision | A separate observed path used 686 frames from a 15,000 km range to about 2.75 m from a moving resident. It retained one active scene and no loading state. Rotation from the marker reached 61.13° N. Recenter returned the focal point to 47.41294° N, 0.98525° E. |
| Simulation | 2,000 initial residents, 429 home plots and 23 named sites. The baseline checkpoint for 31 December at 14:30 contains 2,042 residents. I reconciled 14 births, 36 arrivals and eight deaths against the initial identities. I also checked the closing works balance of about 33,811 internal units against wages, freight and purchases. |

## Limitations

- Verification covers a bounded, evidence-led reconstruction and its technical behavior. The surviving record cannot specify all lost buildings, the exact stage of the roofs or individual households. The study is based on published evidence and transcriptions. No independent historian reviewed it.
- The metre scale is physical. The centimeter-level test tolerance measures coordinate arithmetic only. The modern terrain is locally edited, the geoid offset is omitted, and some reconstructed features can differ by many metres. Surrounding regions and satellite imagery are geographic context. The free camera converges on the single researched town when descending.
- People, transactions and daily weather are synthetic. The court timeline is editorial. Daily checkpoints and coarse replay are designed for rapid seeking. They can differ from an uninterrupted run. Individual buildings have schematic exteriors. The simulator does not reconstruct their interiors.
- Timing samples are browser animation intervals on one machine. An early build showed a 43.7 ms gap. Preallocating crowd buffers and dispatching the initial shadow and weather passes offscreen improved the observed run. Frame drops and perceptible detail changes remain possible on other workloads and hardware. The optional MP4 uses fixed simulation steps and does not measure runtime speed.
- The Git ledger records a local review and the report digest. It relies on a trusted coordinator with a shared authoritative branch for multi-agent use. Independent clones do not share a lock. The repository has no configured hosting remote. No external issue, hosted PR or merge is represented by this record.

## Decision

VERIFIED

I accept ATLAS-0001 at `cbdb23fd20f58e496caa4ad77109a5fba7dddfbd` for the single-settlement milestone, with the limitations above. The exact submission remains unmerged. Later revisions need another review. This decision grants no other agent a region or period.
