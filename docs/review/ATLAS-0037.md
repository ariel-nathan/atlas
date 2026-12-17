# ATLAS-0037 · Jerusalem Theatre and its two forecourts

## Claim

[Issue #117](https://github.com/ariel-nathan/atlas/issues/117) assigns `theatre` the [Jerusalem Theatre exterior](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-theatre/docs/issues/ATLAS-0037.json) in Talbiya. The [claim ledger](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) records ATLAS-0037 on `history/jerusalem-theatre` against `main`. The claim covers 35.210° to 35.219° E and 31.765° to 31.7737° N from 1 December 2026 to 1 January 2027. The east, north and final date boundaries are exclusive.

## Historical brief

[docs/research/jerusalem-theatre.md](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-theatre/docs/research/jerusalem-theatre.md) compares the original building with the Crown wing, explains the materials and sets out the surveyed controls and estimates.

| Evidence | What to inspect |
| --- | --- |
| [Theatre history](https://www.jerusalem-theatre.co.il/eng/About), building section, and [*Das Werk*, 1973](https://doi.org/10.5169/seals-87453), pp. 32–33 and figures 1 and 4. The October 1971 dedication preceded the reported 1972 completion of the first stage. | `sherover` and `mainRelief` set the glass back between rounded stone ends. Angular concrete forms project above it. The loft rises behind this entrance. |
| [Hebrew chronology](https://www.jerusalem-theatre.co.il/תולדות_המבנה), February 1986 and sculpture captions, and [Haklai’s view](https://commons.wikimedia.org/wiki/File:Henry_Crown_Auditorium-Jerusalem.jpg), 1 April 2011. The history gives both 1978 and 1982 for the dove. Its installation year remains open. | `laterWing`, `crownEntrance` and `dove` show the addition, glass grid and obelisk by the second court. The outdoor sculptures are original studies of the forms and materials. |
| [Theatre plaza gallery](https://www.jerusalem-theatre.co.il/אולמות/352/רחבות_חיצוניות), Sherover and Crown sections, and [November–December 2026 programme](https://www.jerusalem-theatre.co.il/files/November-December%202026%20Magazine.pdf#page=27), PDF pp. 27–29 and 43. The programme confirms both wings remained in use. The gallery has no day-specific record of the paving or planting. | `plazas` and `terraces` connect the courts with a stone walk, curved inlays and low garden walls. The model omits the interiors, people, events and temporary banners. |

## Implementation and tests

- `src/jerusalem/districts/theatre.ts` supplies original native geometry at 1:1 scale, with 44,457 vertices, 22,161 triangles and 2,044,212 bytes in the two final mesh buffers. No new dependencies, photographs or textures. The brief credits © OpenStreetMap contributors via Geofabrik under ODbL 1.0, GHS-OBAT and Copernicus DEM, and links to the existing data notices.
- `jerusalem-theatre` keeps the atlas point at 35.215600° E, 31.768900° N. The 15 December 2026 extract gives a 16.2 m entrance chord facing southeast and a 10.3 m Crown recess facing just east of south. At half-metre sample spacing the volumes cover about 98.7% of the building and the model covers 98.8% of the mapped plaza. Upper walls, rooftop elements, paving and planting are estimates. The dated account does not extend the model to earlier decades.
- `node --test tests/jerusalem-theatre.test.mjs` passed nine tests. These check the date and bounds, actual map and elevation products, coverage, paving support, nearby fabric, road clearance, projection, façade depth, repeatability, mesh budget and face orientation. Strict TypeScript passed for the module with the existing project compiler.
- The local software views cover the arrival at range 214 m and yaw 0.58, the rear roofline, the full promenade, both entrances and a close look at the lettering. For the main entrance try local eye (54, 2.34, 35.7) toward (35.5, 8.17, 12.4). For Crown use (−10, 2.51, 44.5) toward (−15, 7.79, 18). Coordinates are east, up and south in metres.
- I also checked the integration terrain at every mesh vertex. All skirt vertices deeper than 1 m below the local datum lay at least 0.75 m below the terrain. The centre is roughly 785.16 m above EGM2008. The 30 m elevation grid and local levelling simplify the hill. The nearest retained building, 161036227, clears the model hull by about 3.55 m.

## Main-thread review

Please review the exact source commit, dated sources and local views in WebGPU. Extend terrain levelling to this site, consolidate the matching gazetteer stop and replace building **44285817** only. Keep plaza 157294877, the adjoining buildings, Chopin Street, the cycleway and the public paths. The street and cycleway clear the mesh vertices by at least 11.1 m and 3.4 m respectively. Paths 1069160423 and 1212960784 meet the apron. The district’s four `activities` entries describe visible architecture for the atlas observation field. The ledger decision remains with the main thread.

Closes #117
