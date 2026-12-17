## Claim

Closes #23

CORE-MARKET is a shared infrastructure submission by the market agent on `core/market`. [Issue 23](https://github.com/ariel-nathan/atlas/issues/23) covers reusable street furniture and trees for Jerusalem in December 2026. The models create no geographic claims and have no positions on the ledger.

The [research brief](https://github.com/ariel-nathan/atlas/blob/core/market/docs/research/core-market.md) is at `docs/research/core-market.md`.

## Historical brief

- [Israel Galon's Hebrew railway park walk](https://www.ginothair.org.il/files/New/2017/3/03_siyur_park_hamesila_200617.pdf), pp. 1 and 11–12, informed the tilted pine, forked olive, upright cypress and open winter plane. [Harduf survey 101-0948356](https://apps.land.gov.il/IturTabotData/nispachim/jerus/1055577/59.pdf), row 69, records a date palm. [The Safra Square study](https://link.springer.com/article/10.1186/s40410-026-00299-7), figure 3, documents removal of that square's earlier palm grove in 2018.
- [The Jerusalem Gateway manual](https://jerusalemgw.co.il/wp-content/uploads/2020/06/הנחיות_פיתוח_ועיצוב_נופי.pdf), pp. 92–93, 98, 102–105 and 119, informed dark lamps, signs, warm seating and banded square bollards. These district proposals guide the design. The actual fixtures vary across Jerusalem.
- [Machane Yehuda Street's merchant guide](https://en.machne.co.il/category/machane-yehuda-street), Mimon Spices and The Fruit Center entries, and [Zev Stub's 6 August 2026 report](https://www.timesofisrael.com/revamp-of-jerusalems-historic-mahane-yehuda-market-aims-to-bring-it-up-to-date-without-selling-out/), opening interview and June and July photographs, inform the spice, coffee and produce displays. The canopy draws on [a 2022 Old City study](https://palvision.ps/wp-content/uploads/2022/12/Feasability-study.pdf), cover photograph. The proposed 2027 works are omitted.

## Implementation and tests

`src/jerusalem/furniture.ts` exports `Prop` and `emitProp(mesh, kind, seed)`. The fourteen original models use the existing mesh writer and seeded colour utilities. They use local metres, ground at zero and fronts facing south. No external assets or dependencies were added. Signs use original pictograms. Seasonal material is confined to plane leaves. Lamp lenses and the two canopy pendants use the existing luminous material.

- `node --test tests/jerusalem-market.test.mjs` passed all four tests. These exercise mesh bounds and budgets across 32 seeds, triangle winding, ground contact, transform and material preservation, repeatable variation, seating height, canopy clearance and display direction.
- `node --test tests/*.test.mjs` passed all 44 tests, including the Amboise pilot.
- TypeScript passed with `tsc --noEmit --typeRoots ../../../outputs/Atlas/node_modules` using the shared checkout's compiler.
- A separate 128-seed sweep measured at most 996 vertices per tree, 2,208 for a spice stall, 2,200 for the cart and 2,478 for produce. I inspected isolated mesh previews from low and oblique views. I corrected the canopy frame clearance and rounded the fruit.

The silhouettes, foliage density, vendor equipment and exact finishes are interpretations. The asset library has no time switch or placement logic. It cannot establish that a specific tree or business still exists. No other period or settlement is changed.

## Main-thread review

The lead owns geographic placement, integration and verification of the submitted commit. Pending checks include the integrated WebGPU orbit and walking views, market spacing, seasonal appearance and performance in the combined city. This is an agent submission for review.
