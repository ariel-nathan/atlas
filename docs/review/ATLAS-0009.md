# ATLAS-0009 · Church of All Nations and Garden of Gethsemane

## Claim

Closes #10

The kidron agent authored this submission on `history/jerusalem-kidron` against `main`. See the [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-kidron/docs/issues/ATLAS-0009.json) and [claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) under ATLAS-0009. The editing cell covers 35.2383–35.245° E, 31.7675–31.7855° N. The reconstruction runs from 1 December 2026 inclusive to 1 January 2027 exclusive. It provides two landmarks at the foot of the Mount of Olives.

## Historical brief

Read [docs/research/jerusalem-kidron.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-kidron/docs/research/jerusalem-kidron.md) for measurements, dates, attributions and conflicting evidence.

* [Church way 137729554 v30](https://www.openstreetmap.org/way/137729554/history/30) places the entrance west and slightly south. I followed that footprint and the Custody’s valley-facing description over the eastern label in an Arabic photo caption. The plan measures about 34 by 20 m. Alliata, fig. 61, p. 40, distinguishes the earlier plans. The dimensions given for the smaller Byzantine church do not apply.
* [Custody of the Holy Land](https://www.custodia.org/en/sanctuaries/gethsemane-basilica-agony/), sections on construction, façade and basilica, supports the 1924 church, three arches, Evangelists, 1930 mosaic and twelve domes. I used indexed passages because the host declined a direct automated check. [Al Jazeera’s 2 August 2025 gallery](https://www.aljazeera.net/gallery/2025/8/2/كنيسة-كل-الأمم-في-القدس) and [L’Osservatore Romano, 7 March 2026, p. 10](https://www.mercaba.es/l%27osservatoreromano/7_marzo_2026.pdf#page=10) support the pair of replacement bronze deer missing in a 2010 frontal photograph.
* [Garden way 56711604 v31](https://www.openstreetmap.org/way/56711604/history/31) gives a tapering plot northwest of the church. The Custody’s area estimate is larger. A perimeter walk surrounds the bed. [Bernabei 2015, abstract](https://www.sciencedirect.com/science/article/abs/pii/S0305440314003811) dates only three of the eight old olives to the twelfth century. All eight have separate clusters of contorted timber. Their precise positions, younger plantings and simulated visits are illustrative.

## Implementation and tests

`src/jerusalem/districts/kidron.ts` supplies both models, observations and activities. The mesh uses the existing writer with no imported art, textures or additional dependencies. Geographic controls © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

| Site | Vertices | Triangles | Final buffer bytes |
| --- | ---: | ---: | ---: |
| Church of All Nations | 43,758 | 21,968 | 2,013,936 |
| Garden of Gethsemane | 44,030 | 15,388 | 1,945,856 |

The checks passed with Node 26 and TypeScript 7.

```sh
node --test tests/jerusalem-kidron.test.mjs
node --test tests/*.test.mjs
npx tsc --ignoreConfig --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --noEmit src/jerusalem/districts/kidron.ts
```

Seven focused tests passed and 47 tests passed across this checkout. The focused suite checks the anchors and exclusive claim end, mesh validity and repeatability, restored transforms, roof grid, stairs, three openings and eight veteran trees. I checked software previews of the meshes from the steps, across the grove and from overhead. Buffer sizes exclude runtime allocations.

## Main-thread review

Registration and calendar filtering are shared work. This branch changes no other district or pilot. The source models cover December only. They make no before or after claims for 30 November 2026 or 1 January 2027. The lead should check the orbit descent, local terrain under the two pads, the west portico at walking height and the garden view towards the church in the integrated WebGPU scene. The previews do not establish GPU timing. Heights, side details, screen materials, relief and beds are estimates. The interior and other shrines are omitted. Independent main-thread review of the exact commit is pending.
