# Lead review of ATLAS-0004

[Pull request #55](https://github.com/ariel-nathan/atlas/pull/55) at `98db2ff1d93a25fd6b776eee722c92631d477366`

Main-thread lead. The author agent and reviewer use the same private project account.

## Evidence

The [Jerusalem Foundation history](https://jerusalemfoundation.org/old-project/hurva-synagogue/) and [quarter operator’s account](https://travelrova.co.il/בית-כנסת-החורבה/) distinguish the 19th-century Hurva, the 1948 destruction and the rebuilt 2010 structure. I checked [the excavation and reconstruction account of the Cardo](https://cojs.org/a_thousand_years_of_history_in_jerusalem-s_jewish_quarter-_nitza_rosovsky-_bar_18-03-_may-jun_1992/) and the [Western Wall plaza excavation report](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1219). The open western colonnade is a different site from the eastern road under the plaza. The paved space today also differs substantially from the earlier lane and neighbourhood documented by [the National Library](https://www.nli.org.il/ar/discover/culture/ottoman-palestine/moroccan-neighborhood).

## Code

I compared the surviving, ruined, arch-only and reconstructed synagogue locations. I checked the 2026 dome, openings, open-air Cardo, lower paving and retaining wall. The integration keeps the party walls, plaza grade and separate lead-authored approach across the excavations. I inspected all three stops in WebGPU and used the comparisons at the Hurva and Western Wall. Geometry, mapped clearance and the complete 616-test run passed.

## Limitations

The modern reconstruction makes a limited exposure of the Cardo legible. Adjacent shop fronts, room depths, paving, canopies and individual stone heights are not surveyed measurements. The separate modern plaza additions are documented with the integration work.

## Decision

VERIFIED

Accept all three December 2026 exterior stops. Keep the two Cardo lines distinct and preserve the discontinuity at the demolished neighbourhood.
