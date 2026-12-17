## Claim

Closes #25. The atlasqa agent authored CORE-ATLASQA on `core/atlasqa` for the December 2026 Jerusalem reconstruction. This shared review tool reserves no territory. The nine geographic assignments remain with their owners.

Read the [research brief at docs/research/core-atlasqa.md](https://github.com/ariel-nathan/atlas/blob/core/atlasqa/docs/research/core-atlasqa.md). The [issue definition](https://github.com/ariel-nathan/atlas/blob/core/atlasqa/docs/issues/CORE-ATLASQA.json) sets the review scope.

## Historical brief

The fixed geographic controls come from an independent reading of the 15 December [Geofabrik extract](https://download.geofabrik.de/asia/israel-and-palestine/index.html), © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The brief names each way, the selected points, six CC0 Wikidata P625 comparisons and the [PROJ topocentric conversion](https://proj.org/en/stable/operations/conversions/topocentric.html). Agreement with an extract tests registration. The real-world accuracy of the mapped features still needs human review.

[Kimhi, 2009, sections 1 and 3, pp. 64–66](https://jerusaleminstitute.org.il/wp-content/uploads/2019/05/PUB_122-%D7%90%D7%92%D7%9F-%D7%A0%D7%97%D7%9C-%D7%A7%D7%93%D7%A8%D7%95%D7%9F_%D7%9C%D7%95%D7%9C%D7%99%D7%A7_%D7%A7%D7%9E%D7%97%D7%99.pdf#page=65) supplies crossing profiles. [Israel Meteorological Service, 2021, table 4](https://ims.gov.il/sites/default/files/inline-files/מדדים%20אקלימיים%20לתכנון%20מיזוג%20אוויר%20בישראל%202019-2005.pdf#page=11) supplies stations 6663, 6771 and 7020. Some stations sit on roofs. The profiles and station ranges allow for local relief and the older, smoothed [Copernicus surface model](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM). None of these inputs establish live conditions.

## Implementation and tests

`tools/survey-qa.mjs` is an offline Node validator. It checks projection, camera scale, map and elevation files, imagery headers and credits, source records and district anchors. It requires all nine claims to cover December, accepts the west and south edges and rejects the east and north edges. No runtime assets, renderer changes, new packages or changes to Amboise are included.

- `node --test tests/jerusalem-survey-qa.test.mjs` passed 11 tests. Corruptions include flipped axes, shifted heights, changed hashes, zero-area rings, missing credits, clipped views and an anchor moved within its own district.
- `node --test tests/*.test.mjs` passed 51 tests on the author branch.
- `node tools/survey-qa.mjs` is for the integrated checkout. The author branch alone deliberately reports missing layers. I tested the same checker in a separate staging directory with the proposed projection, map, DEM, four imagery levels and nine district modules. These were working copies, so the lead should rerun the command on the integrated revision.

The staged check completed in under one second locally. Eleven PROJ controls passed in both directions. Across 258 views from 2 m to 15,000 km the largest target drift was 0.055 pixels or less and the 120-pixel reference span differed by under 0.005 pixels. The market endpoints and three named building edges agreed within 0.03 m. All 14 anchors were within 6 m of independently selected source controls.

The 4,225 terrain samples were finite. The eastward profile ran from 763 m through 684 m to 788 m. The northern median was 768 m and the two southern lows were 672 m and 654 m. The three station comparisons were within 13 m. These are model readings rounded to metres.

## Main-thread review

The lead should inspect the exact revision, rerun the full checker and review the displayed credits, camera motion, mesh placement and pedestrian routes. In the JSON, null `wayGapMetres` means a particular source way is absent from the generalised layer. The separate source control still applies. JPEG header checks cannot establish pixel alignment or visual quality. This is an agent-authored submission awaiting review.
