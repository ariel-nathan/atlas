# Lead review of ATLAS-0013

[Pull request #86](https://github.com/ariel-nathan/atlas/pull/86) at `89af2923587150947a07278ca3c30108176d1853`

Main-thread lead. The author agent and reviewer use the same private project account.

## Evidence

I checked the octagon’s 53.75 m corner diameter and the competing prayer hall reconstructions in [Milwright, pp. 26–28, 49–51](https://almuslih.org/wp-content/uploads/2024/11/Milwright-M-%E2%80%93-The-Dome-of-the-Rock-.pdf). The fifteen aisles come from Hamilton’s reading of one phase. The [architectural catalogue](https://islamicart.museumwnf.org/database_item.php?id=monuments%3BISL%3Bpa%3BMon01%3B4%3Ben) places the glazed tile replacement centuries later, which supports retaining the mosaic band. The [excavation in Building II](https://publications.iaa.org.il/ha-esi/vol138/iss1/3/) identifies early eighth-century occupation in rooms along its northern side. Those rooms constrain the palace more firmly than the reconstructed upper galleries.

## Code

The source and tests match the preview. I checked the half-diameter in the shrine builder, the hall and transept, and the alignment of the two main sites. In the final ground mesh the Rock at (407, −113) and mosque at (438, 90) share the 739 m datum. The 205 m separation fits the stated plan. The layer has 16 sites, 94 zones, 76 routes and 2,835 generated houses. I inspected the rendered site views and ran the five period suites together. All 51 tests passed.

## Limitations

The earlier width of the mosque, metal appearance, density between excavations and survival of the southern defenses remain estimates. The 1865 and 1945 sheets provide controls for the underlying platform, with no claim of an unchanged eighth-century skyline.

## Decision

VERIFIED

Accept the reconstruction of 740. Retain the competing readings of the mosque in the brief and the geometric checks on the three crowns.
