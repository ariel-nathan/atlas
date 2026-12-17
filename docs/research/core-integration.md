# Jerusalem through time

Atlas keeps the camera at one geographic location while the city changes. The focal area is the Old City and the surrounding valleys. [UNESCO’s property description, dossier 148rev](https://whc.unesco.org/en/list/148) situates the Dome of the Rock, the Western Wall and the Church of the Holy Sepulchre within that wider ensemble. The model’s geographic editing cells assign responsibility for individual sites. They carry no meaning for present or historical political boundaries.

## What a date means

The timeline uses selected reconstructions in the Common Era. Each is a hypothesis about a period indexed by a year. A source may date a wall closely and leave the roof uncertain. The display makes a discrete change between dates. Interpolating the architecture would give an invented construction date to every wall.

One example is the valley street. The [Area S2 excavation, Hagbi and Uziel, abstract](https://publications.iaa.org.il/atiqot/vol120/iss1/13/) records a Byzantine paved route. [Taxel’s pottery report, abstract paragraphs 2 and 3](https://publications.iaa.org.il/atiqot/vol120/iss1/14/) places the initial construction somewhere in the middle or late sixth century and the end of that stretch in the first half of the eighth. Seeing it in 570 and comparing it with 740 gives the viewer a useful question to investigate. Those dates do not establish a precise year of construction or closure.

The two historical maps allow a direct comparison with surviving survey evidence. The 1865 sheet credits [Charles Wilson, scan record and description](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg). The [Survey of Palestine catalogue record, National Library of Israel](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) identifies a 1936 compilation revised using information from 1945. Printed grid alignment and the agreement at actual landmarks are distinct measurements. See the [1865 registration](core-atlas1865.md) and [1945 registration](core-atlas1945.md).

## Comparing elevations

An Earth-centred frame is rotated into east, up and south near 35.231° E, 31.777° N. One scene unit represents one metre. Double-precision calculations keep the globe and camera aligned. The vertex shader sees positions close to the local origin. The elevation origin of 750 m is a numerical convenience. The surface heights are approximations.

The [Copernicus DEM product description, overview and surface model distinction](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) explains that the surface can include buildings and vegetation. The underlying radar data are modern. Each dated scene supplies flat supports for major courts and buildings. A short blend at their edges lets them meet the terrain without moving the monuments horizontally. Narrow archaeological strata, buried channels, the original height of an ancient approach and interventions on individual terraces can differ by metres. In comparison mode both layers use one camera with clearance above the higher surface.

## Filling the gaps

Individual models describe selected landmarks. Other historical roofs come from the [spatial planner](core-eraspatial.md) and [architectural vocabulary](core-fabric.md). The outlines of land use, routes, open ground and monuments constrain the generated dwellings. Ordinary buildings can move as their surroundings change. A missing roof on the other side of the divider cannot on its own demonstrate a loss. Gardens and groves have illustrative tree placements.

The 2026 layer relies on [OpenStreetMap](https://www.openstreetmap.org/copyright) under the ODbL. Mapped features are incomplete and heights are often estimates. The credit and a route to the reusable extract travel with the map. [OSMF attribution guidance](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) informed placement. [The geographic data brief](core-geodata.md) describes sources and rights.

## Scope of the world view

The globe and regional satellite mosaic provide modern geographic context. Cloud motion is procedural. Outside a reconstructed district the historical ground is an illustration of the landscape. Comparing dates is most informative within Jerusalem. Every scene uses the same adjustable December lighting reference, described in [Sun position](core-solar.md). This assumption separates changes in architecture from changes in illumination.

The main thread checked these source records on 17 December 2026 UTC. Individual briefs provide further locators and limits.
