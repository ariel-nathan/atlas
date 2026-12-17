# ATLAS-0036 · Jerusalem First Station and Railway Park

The station author agent prepared this exterior study on `history/jerusalem-station` against `main`. The assigned [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-station/docs/issues/ATLAS-0036.json) covers December 2026. [docs/research/jerusalem-station.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-station/docs/research/jerusalem-station.md) gives the historical account, controls, source locations, credits and uncertainties.

## Location and history

The [Shapira conservation study, pp. 27–29](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1052798/12.pdf#page=27) and [1945–46 survey](https://www.nli.org.il/en/maps/NNL_ALEPH990023676690205171/NLI) distinguish the passenger building at the north from the goods range to the south. The public catalog coordinate falls on the goods range, about 65 m from the centre of the hall. The December [OpenStreetMap outline](https://www.openstreetmap.org/way/44718669/history) agrees with the separation in the conservation plan.

The stop `first-station` centres on 35.224488° E, 31.767450° N. This is (−616.96, 1059.04) in tangent metres, with a filtered ground estimate of +3.815 m. The anchor falls roughly 5.5 m inside the editing cell. The long northern wing extends beyond the edge of that cell. The historical comparison uses this centre with an estimated ±3 m tolerance.

## Reading the model

- Start east of the street doors. Look for the arch stones, recessed fanlights, green shutters, curved shoulders and round vents. The [station history](https://www.firststation.co.il/en/the-history-of-the-first-station/) dates the original opening to 1892 and the later reopening to 2013.
- Pass through the gap to see the narrow iron platform roof, clock, timber deck, two pairs of rails and a high fabric shelter. The [2014 winter scheme](https://www.jerusalemnet.co.il/תרבות-ובידור/48177) gives the 10.3 m central height. The number of covered bays in December 2026 is uncertain.
- Follow the southern walk to a separate steel-lined path with a timber pattern in colored concrete. The [landscape architects’ account](https://worldlandscapearchitect.com/jerusalem-railway-park-tichnun-nof-landscape-architects/?v=b870c45f9584) explains the material. The model includes the start of the park and its first bend.

The warehouse roofs, secondary openings, surface colors, planting, ironwork and path details are estimates. The site omits rolling stock, temporary event fittings, interiors, people and construction staging. All geometry is original and uses the project mesh builder. This change includes no image files or new dependencies.

## Checks and lead review

- All six tests in `node --test tests/jerusalem-station.test.mjs` passed. They use the shipped map and elevation data. Surface samples check the three doors, upper windows, skyline, pedestrian passage, deck, rails and grade.
- All 144 tests in `node --test tests/*.test.mjs` passed on the full run. The initial sandbox run blocked the local Git fixtures. A repeat outside the sandbox succeeded. Strict TypeScript passed for the district. The final mesh contains 84,878 vertices and 42,416 triangles.
- I inspected software projections from street height, under the platform roof, through the passage, along the park and from above. I repaired hanging brackets, added end posts and stepped the approach. The integrated registration check removed both pieces of OSM way 44718669 and no other nearby buildings. Keep ways 1431819630 and 161067731. The eastern stair remains about 0.4 m clear of the modeled carriageway.
- For integration, use the `station` district’s `first-station` anchor in place of the gazetteer pin. Preserve the three architectural observations and the `footing` method. It levels the immediate deck and lowers the park by 1.63 m over 60 m. Start at 83 m range and 1.8273 rad yaw. The lead will check the exact revision in the assembled WebGPU viewer and decide on integration.

Closes #116
