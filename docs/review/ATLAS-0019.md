## Claim

Closes #72

Agent **midcentury** authored ATLAS-0019 for the Jerusalem area, 1 January 1965 through 31 December 1965. The model uses the latter half of the year so the museum is open. See [issue #72](https://github.com/ariel-nathan/atlas/issues/72), the [atlas-claims assignment](https://github.com/ariel-nathan/atlas/tree/atlas-claims) and [the research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-midcentury/docs/research/jerusalem-midcentury.md) at `docs/research/jerusalem-midcentury.md`.

## Historical brief

The [Survey of Palestine, Old City sheet revised 1945](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) supplies the street framework in `core.ts`. Several major changes followed.

- The [Jerusalem Foundation, Hurva Synagogue, first four paragraphs](https://jerusalemfoundation.org/old-project/hurva-synagogue/) places this view between the 1948 loss of the roof and the 1978 memorial project. `lower.ts` leaves an irregular ruin. It also preserves the Maghrebi houses removed in 1967, described by [WAFA, حارة المغاربة في القدس](https://info.wafa.ps/pages/details/29898), and the [28 m by 3.6 m lane](https://thekotel.org/en/wailing-wall-western-wall/). The surviving wall profiles and roof arrangement are inferred.
- In `court.ts`, the [Jordanian restoration account, 1956–64 works](https://mfa.gov.jo/Content/القدس-والوصاية-الهاشمية) and [UNESCO, section 8.1](https://unispal.un.org/pdfs/unesco2.pdf#page=18) support gold-colored aluminum on the octagon and silver-colored aluminum on the prayer hall. The sources differ on the date of the second installation. Both place it before 1965.
- In `modern.ts` the [hotel association, opening history](https://jha.viim.co.il/resources/html/sevenArches.html) dates the ridge hotel’s formal opening to 1964. [KKL, 11 May 1965](https://www.kkl.org.il/education/today_in_history/israel-museum-11-5-1965.aspx) dates the new museum and the [museum archive, 1962–65 photo captions](https://www.imj.org.il/en/exhibitions/architecture-%C2%A0shrine-book) documents the Shrine of the Book. Guest wings and stepped gallery groupings are approximate. The brief covers the other landmarks, 1960s housing, peripheral settlements, changes before and after, conflicting evidence and map registration.

## Implementation and tests

The period entry is `src/jerusalem/periods/midcentury.ts`. Its folder contains 20 original landmark models, 152 land-use areas, 124 linear features, 200 explicit footprints and 14 separate level areas. The eastern platform uses 739 m and the lane 729 m. [Warren and Conder, 1884, p. 187](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=203) gives 2,392.5 feet for the pavement. The [2015 IAA report, rooms and paving L9500 and L9051](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=18755&mag_id=122&print=all) gives a check west of the lane. The brief discusses the second historic value, differences in date, paving, vertical datum and the stepped wall treatment. Other grading follows the shared relief, where modern roof returns may raise small sites by 10–15 m or more. Outside the Old City, district edges and roads can differ by tens to hundreds of metres. The brief credits the public-domain Survey of Palestine sheet from the National Library of Israel and explains the shared terrain and geographic checks. No external asset files, dependencies or changes to other years are included.

Checks passed on Node 26.13.0 with the repository TypeScript compiler.

```sh
node --test tests/jerusalem-period-midcentury.test.mjs
tsc --ignoreConfig --noEmit --strict --skipLibCheck --noUnusedLocals --target es2023 --module preserve --moduleResolution bundler --allowImportingTsExtensions src/jerusalem/periods/midcentury.ts
```

All 13 tests passed. The review revision corrected the Jaffa Gate wall joint and bend, aligned the station and west-side track with [Survey of Palestine, sheet 4, 1945–46](https://commons.wikimedia.org/wiki/File:Jerusalem-Compiled,_drawn_and_printed_by_the_Survey_of_Palestine-4.jpg), and corrected fixed positions at the Hurva, Redeemer, Damascus Gate and Dormition. Additional tests check three horizontal sections through the gate, the station platform and retained geographic points. They cover geography, dates, polygon intersections, road centerlines against explicit footprints, separate grades, normal direction, triangle area, materials, landmark profiles and repeatability. The 20 custom builds total 285,983 vertices and 143,409 triangles, or 13,160,228 bytes of vertex and index data. Generating and packing these meshes took 34.3 ms on the first local Node run and 15.7–20.8 ms in the next seven runs. This excludes terrain, infill and GPU work.

I inspected isolated software renders from above and at eye level. Useful comparisons in the integrated viewer include the two dome colors from above the eastern court, the empty roofline at Hurva and the new museum west of the Old City. For the narrow lane use local x = 322, z = 20 and eye height about 1.7 m above its paving. The paired portals face the court south of the Holy Sepulchre. At the Shrine look across the pool toward the white lid.

## Main-thread review

The lead will check this commit against the evidence and inspect the integrated WebGPU scene. Please recheck Jaffa Gate from the exterior, the station and its western platform, the 10 m transition from the lane to the upper precinct, smaller pads, generated infill and same-camera comparisons with 1945 and today. Those integrated checks remain open.
