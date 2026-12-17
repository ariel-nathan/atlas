# ATLAS-0009 · Kidron Valley churches, Gethsemane and rock-cut monuments

## Claim

Closes #10

The kidron agent authored this submission on `history/jerusalem-kidron` against `main`. See the [issue definition](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-kidron/docs/issues/ATLAS-0009.json) and [claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) under ATLAS-0009. The editing cell covers 35.2383–35.245° E, 31.7675–31.7855° N. The reconstruction runs from 1 December 2026 inclusive to 1 January 2027 exclusive. Five landmarks cover two church exteriors, the olive garden and three rock-cut monuments on the lower western slope of the Mount of Olives.

## Historical brief

Read [docs/research/jerusalem-kidron.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-kidron/docs/research/jerusalem-kidron.md) for measurements, dates, attributions and conflicting evidence.

* [Church way 137729554 v30](https://www.openstreetmap.org/way/137729554/history/30) places the entrance west and slightly south. I followed that footprint and the Custody’s valley-facing description over the eastern label in an Arabic photo caption. The plan measures about 34 by 20 m. Alliata, fig. 61, p. 40, distinguishes the earlier plans. The dimensions given for the smaller Byzantine church do not apply.
* [Custody of the Holy Land](https://www.custodia.org/en/sanctuaries/gethsemane-basilica-agony/), sections on construction, façade and basilica, supports the 1924 church, three arches, Evangelists, 1930 mosaic and twelve domes. I used indexed passages because the host declined a direct automated check. [Al Jazeera’s 2 August 2025 gallery](https://www.aljazeera.net/gallery/2025/8/2/كنيسة-كل-الأمم-في-القدس) and [L’Osservatore Romano, 7 March 2026, p. 10](https://www.mercaba.es/l%27osservatoreromano/7_marzo_2026.pdf#page=10) support the pair of replacement bronze deer missing in a 2010 frontal photograph.
* [Garden way 56711604 v31](https://www.openstreetmap.org/way/56711604/history/31) gives a tapering plot northwest of the church. The Custody’s area estimate is larger. A perimeter walk surrounds the bed. [Bernabei 2015, abstract](https://www.sciencedirect.com/science/article/abs/pii/S0305440314003811) dates only three of the eight old olives to the twelfth century. All eight have separate clusters of contorted timber. Their precise positions and the younger plantings are illustrative.
* [Mary Magdalene way 280347366 v18](https://www.openstreetmap.org/way/280347366/history/18) places the church on a separate slope about 103 m east and 45 m south of All Nations. The [Russian Mission’s description](https://rusdm.ru/guide/85) gives five domes. [Ynet, 13 May 2026](https://www.ynet.co.il/architecture/article/ry7k9narzl), section מריה מגדלנה, gives seven. [Platonov, chapter 2](https://ros-vos.net/history/rp/4/9/2/), 1888 report following note 9, puts five together on the main square and one each over the altar and belfry. The model includes all seven, two ranks of rounded gables, a divided stair, a mosaic and an open bell gallery. Heights are estimated.
* [City of David, part 1](https://cityofdavid.org.il/agripas-grave/), between figs. 1 and 2, supports the 19.70 m height of Absalom’s monument, Ionic columns, Doric frieze, flaring cornice, rope moulding, concave cone, flower finial and broken west panel. The name is traditional.
* [Zissu and Abadi, 2024, pp. 368–370](https://cercetari-arheologice.ro/wp-content/uploads/2024/11/ca31_2_05_Zissu.pdf#page=22), figs. 21–23, identifies the Hezir family burial place and adjoining solid memorial under a pyramid. Two Doric columns stand in a deep recess under ten triglyphs. The [Hebrew study, fig. 7](https://www.ariel.ac.il/wp/judea-and-samaria-research-studies/wp-content/uploads/sites/144/2019/12/03_AbadiZissu_JSRS28-2.pdf#page=14) and [Jerusalem Revealed, “Tomb of Zachariah”](https://vilnay.kinneret.ac.il/wp-content/uploads/2024/02/Jerusalem-revealed-archaeology-in-the-Holy-City.pdf#page=24) agree within 0.1 m. I used 12.2 m overall above a short rock platform. This fits the photographs better than the 9 m estimate in [Heritage 2019, section 2](https://www.mdpi.com/2571-9408/2/1/20). The memorial’s dedication remains uncertain.

## Implementation and tests

`src/jerusalem/districts/kidron.ts` supplies the five meshes, evidence notes and three visible architectural details in the existing activities field. The definition in `docs/issues/ATLAS-0009.json`, research brief, `tests/jerusalem-kidron.test.mjs` and this review file complete the submission. The mesh uses the existing writer with no imported art, textures or additional dependencies. Geographic controls © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

| Site | Vertices | Triangles | Final buffer bytes |
| --- | ---: | ---: | ---: |
| Church of All Nations | 43,758 | 21,968 | 2,013,936 |
| Garden of Gethsemane | 44,030 | 15,388 | 1,945,856 |
| Church of Mary Magdalene | 40,163 | 19,749 | 1,843,508 |
| Absalom’s Monument | 40,485 | 17,631 | 1,830,972 |
| Benei Hezir and the Tomb of Zechariah | 41,915 | 16,633 | 1,876,196 |

The checks passed with Node 26 and TypeScript 7.

```sh
node --test tests/jerusalem-kidron.test.mjs
node --test tests/*.test.mjs
npx tsc --ignoreConfig --strict --skipLibCheck --target ES2023 --module ESNext --moduleResolution bundler --allowImportingTsExtensions --noEmit src/jerusalem/districts/kidron.ts
```

All 13 focused tests passed and all 53 tests passed across this checkout. The focused suite checks the anchors, exclusive claim end, mesh validity, winding, repeatability and restored transforms. It measures the basilica roof grid, stairs and arches, the eight veteran trees, seven flared gold dome profiles, the concave stone cone, the recessed family tomb and the slope of the pyramid. I checked software previews from the steps, across the grove, from both sides of Mary Magdalene and from low and high angles in the valley. Buffer sizes exclude runtime allocations.

I checked placement against the lead’s shared map, elevation and terrain code separately. The three new models replace only the four intended building outlines. Mary Magdalene has a 21 m terrain radius to support the stair corners on the 10 m terrain grid. The largest difference sampled under its low vertices was under 2 cm. The two monument pads were level at sampled vertices. This integration check depends on the shared survey files and is separate from the branch tests.

## Main-thread review

Registration and calendar filtering are shared work. This branch changes no other district or pilot. The source models cover December only. They make no before or after claims for 30 November 2026 or 1 January 2027. The lead should check the orbit descent, west portico, perimeter walk, stair corners and the join between the short scarps and the valley slope in the integrated WebGPU scene. Only the original church and garden use the same grade. The three new anchors need independent elevations. The previews do not establish GPU timing. Church heights, screen materials, planting, erosion and cliff outlines are estimates. Interiors and most of the cemetery are omitted. Independent main-thread review of the exact commit is pending.
