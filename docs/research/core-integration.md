# Jerusalem through time

Atlas keeps the camera at one geographic location while the city changes. The focal area is the Old City and the surrounding valleys. [UNESCO’s property description, dossier 148rev](https://whc.unesco.org/en/list/148) situates the Dome of the Rock, the Western Wall and the Church of the Holy Sepulchre within that wider ensemble. The model’s geographic editing cells assign responsibility for individual sites. They carry no meaning for present or historical political boundaries.

## What a date means

The timeline uses selected reconstructions in historical BCE and CE numbering. See the [calendar and archaeological horizons](core-chronology.md). Intervals vary, even though the stops are evenly spaced for selection. Each is a hypothesis about a period indexed by a year. A source may date a wall closely and leave the roof uncertain. The display makes a discrete change between dates. Interpolating the architecture would give an invented construction date to every wall.

One example is the valley street. The [Area S2 excavation, Hagbi and Uziel, abstract](https://publications.iaa.org.il/atiqot/vol120/iss1/13/) records a Byzantine paved route. [Taxel’s pottery report, abstract paragraphs 2 and 3](https://publications.iaa.org.il/atiqot/vol120/iss1/14/) places the initial construction somewhere in the middle or late sixth century and the end of that stretch in the first half of the eighth. Seeing it in 570 and comparing it with 740 gives the viewer a useful question to investigate. Those dates do not establish a precise year of construction or closure.

The two historical maps allow a direct comparison with surviving survey evidence. The 1865 sheet credits [Charles Wilson, scan record and description](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg). The [Survey of Palestine catalogue record, National Library of Israel](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) identifies a 1936 compilation revised using information from 1945. Printed grid alignment and the agreement at actual landmarks are distinct measurements. See the [1865 registration](core-atlas1865.md) and [1945 registration](core-atlas1945.md).

## Comparing elevations

An Earth-centred frame is rotated into east, up and south near 35.231° E, 31.777° N. One scene unit represents one metre. Double-precision calculations keep the globe and camera aligned. The vertex shader sees positions close to the local origin. The elevation origin of 750 m is a numerical convenience. The surface heights are approximations.

The [Copernicus DEM product description, overview and surface model distinction](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) explains that the surface can include buildings and vegetation. The underlying radar data are modern. Each dated scene supplies flat supports for major courts and buildings. A short blend at their edges lets them meet the terrain without moving the monuments horizontally. Narrow archaeological strata, buried channels, the original height of an ancient approach and interventions on individual terraces can differ by metres. In comparison mode both layers use one camera with clearance above the higher surface.

### The early spring and valley

At the survey point 35.236572° E, 31.773246° N the modern elevation grid returns about 657.1 m. The difference from the water source is important. [Amos Frumkin, section 4 on the Gihon](https://www.academia.edu/119170152/CAVES_AND_KARST_HYDROGEOLOGY_OF_JERUSALEM_ISRAEL) describes a cave outlet at 635 m above sea level, about three metres below the adjoining valley floor today. The 22 m difference between the two data sources cannot be read as a measurement of the thickness of fill. The steep slope, spatial resolution and the distinction between ground and water all matter.

In the 1700 and 701 BCE views the outlet is set to 635 m. A smooth correction to the modern grid follows a strip of the Kidron valley, extending a maximum of 202 m either side of its approximate axis and tapering back to the inherited surface. This is an imagined ancient surface between reference points. The Bronze Age approach rises about 7.6 m above the outlet. Its steps and precise incline are conjectural. This adjustment supersedes the *displayed* heights in the original [Bronze Age submission](jerusalem-bronze.md), which records the unadjusted grid. The [2025 IAA report, figures 1–3](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=27736) describes the paired walls and later overlying works. [Regev et al., 2021, phases III and IV](https://www.cambridge.org/core/journals/radiocarbon/article/middle-bronze-age-jerusalem-recalculating-its-character-and-chronology/395398B461A28D7A055AE4577D101E43) discuss a possible break in occupation around the next century.

The Iron Age scene has a second local support for the dam and its illustrative 633 m water level. The [2025 Siloam study, figures 1 and 2](https://doi.org/10.1073/pnas.2510396122) dates the mortar to around 800 BCE. The elevation, extent of water and appearance of the banks in this view do not follow from the radiocarbon samples. Neither early scene models underground flow. See the [Iron Age brief](jerusalem-iron.md) for the chronological alternatives.

## Filling the gaps

Individual models describe selected landmarks. Other historical roofs come from the [spatial planner](core-eraspatial.md) and [architectural vocabulary](core-fabric.md). The outlines of land use, routes, open ground and monuments constrain the generated dwellings. Ordinary buildings can move as their surroundings change. A missing roof on the other side of the divider cannot on its own demonstrate a loss. Gardens and groves have illustrative tree placements.

The planner proposes footprints in two dimensions. A second pass in the viewer samples the rendered ground at the corners, edges, centre and front threshold of each candidate. An entrance can move to a different wall, or a smaller plan can fit inside the original parcel. A plot stays vacant if the sill or foundation would be implausible. The spatial engine's proposed count and the final visible count therefore differ. Neither is a population estimate. The independent geometry check samples 128 positions around each accepted footprint.

### Hillsides

The [Jerusalem biodiversity study, p. 18](https://cbc.iclei.org/wp-content/uploads/2016/09/Jerusalem-Biodiversity-Report_2013.pdf#page=18) gives modern context for the transition from the uplands to the east. The historical material combines terrain exposure, rock outcrops and a broadly drier eastern slope with the land uses proposed in the individual briefs. Low scrub clusters in unassigned areas are a visual convention. Their positions stay fixed across dates unless development or a recorded land use intervenes.

[Terracing at Ramat Rahel](https://cris.huji.ac.il/en/publications/archaeological-investigations-and-osl-dating-of-terraces-at-ramat/) provides dated local examples. [Luminescence measurements of terrace soils](https://cris.huji.ac.il/en/publications/using-osl-measurements-to-decipher-soil-history-in-archaeological/) illustrate the problem of earlier grains in later structures. Narrow marks in the ground follow rock bedding. A subtle pattern within cultivated plots suggests rows or worked slopes. It cannot date an individual terrace. The city’s detailed modern aerial image is suppressed around earlier reconstructions and returns gradually with distance.

The 2026 layer relies on [OpenStreetMap](https://www.openstreetmap.org/copyright) under the ODbL. Mapped features are incomplete and heights are often estimates. The credit and a route to the reusable extract travel with the map. [OSMF attribution guidance](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) informed placement. [The geographic data brief](core-geodata.md) describes sources and rights.

## Scope of the world view

The globe and regional satellite mosaic provide modern geographic context. Cloud motion is procedural. Outside a reconstructed district the historical ground is an illustration of the landscape. Comparing dates is most informative within Jerusalem. Every scene uses the same adjustable December lighting reference, described in [Sun position](core-solar.md). This assumption separates changes in architecture from changes in illumination.

The main thread checked these source records on 17 December 2026 UTC. Individual briefs provide further locators and limits.

## The lane beside the Western Wall

The 1865, 1945 and 1965 models share a narrow lane. The [Survey of Western Palestine, Jerusalem volume (1884), p. 187](https://content.ecf.org.il/files/M00868_PEFSurveyOfWesternPalestineJerusalem1884English.pdf#page=203) gives its pavement at 2,392.5 feet, about 729.2 m. The [2015 excavation report on the area farther west](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=18755&mag_id=122&print=all), loci 9500 and 9051, records a floor used until 1967 at 728.59 m and a street surface at 728.68 m. Their different positions matter. The older measurement provides a reasonable starting estimate near the Wall. Neither value fixes every pavement after resurfacing.

The [2019 Wilson’s Arch report, opening description](https://hadashot.iaa.org.il/report_detail_eng.aspx?id=25662&mag_id=127) places its 735 m apex about seven metres above the modern prayer area. The [2009 excavation report, discussion of Figure 22](https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1219) describes a western edge around 731.1 m and the demolition of the Mughrabi Quarter to create the modern plaza in 1967. The current stepped surface is a simplified interpretation.

The terrain grid steps by 2.5 to 5 m around the lane. A slope interpolated across the vertical retaining wall would obscure some of the historic paving. The lower ground therefore extends below the model of the upper terrace to hide that interpolation within the architecture. At historic pools the building plan fixes a shoreline. A flat water surface, its height and the stone lip are illustrative. Seasons, silting and maintenance would have changed how much water was present. The drawn routes of the aqueduct show connections at the arches. The model does not reconstruct its hydraulic gradient.

## Comparing one place across dates

Seven guided comparisons use an identical geographic target throughout each story. A visitor may drag the dividing line all the way across a landmark, turn the camera or change either date. The camera anchors themselves describe useful viewpoints. They do not imply that every sanctuary occupied the same footprint or that a historical survey has centimetre accuracy.

### Jaffa Gate

The stone doorway and the opening beside it have different histories. [Abigail Jacobson, “Contested Public Space in Downtown Jerusalem,” pp. 203–04, notes 52–53](https://publikationen.uni-tuebingen.de/xmlui/bitstream/handle/10900/130889/Jacobson_contested-public-space_oa.pdf?isAllowed=y&sequence=2#page=10) distinguishes the removal of the public fountain in 1921 and the clock in 1922. The [1912 study](jerusalem-clocktower.md) addresses inconsistent dating of the tower and the adjacent road. The stories show the two structures together before their removal.

### Western Wall plaza and Hurva Synagogue

The [1967 account in *June 1967 in Personal Stories of Palestinians and Israelis*, p. 54 in the PDF](https://univerlag.uni-goettingen.de/bitstream/handle/3/isbn-978-3-86395-529-8/KAEE15_Bendix.pdf?isAllowed=y&sequence=1#page=54) describes how the residents had to leave before bulldozers razed the quarter. See also [the account and photographs of the neighborhood collected by the National Library of Israel](https://www.nli.org.il/ar/discover/culture/ottoman-palestine/moroccan-neighborhood). The comparison shows a pre-demolition neighborhood in 1965 and the present plaza with later finishes. It cannot identify a particular household from a generated roof.

In the Jewish Quarter, the [Jerusalem Foundation project record](https://jerusalemfoundation.org/old-project/hurva-synagogue/) gives the sequence of the 1864 building, destruction in 1948 and memorial arch in 1978. The [reconstructed synagogue’s visitor record, Hebrew history section](https://travelrova.co.il/בית-כנסת-החורבה/) dates the reopening to 2010. The arch therefore belongs in neither the 1965 nor 2026 model. The models use estimates for the ruined masonry.

### Eastern precinct and Holy Sepulchre

The [Israel Museum, Early Roman period](https://www.imj.org.il/en/node/130) places Herod’s works and the destruction of the Temple in context. The [Metropolitan Museum of Art, first caption and paragraph on form](https://www.metmuseum.org/exhibitions/listings/2012/byzantium-and-islam/blog/where-in-the-world/posts/dome-of-the-rock) dates the Dome of the Rock to 691–92. For the disputed earlier sanctuary footprint, the sparse evidence for 570 and the chronology of Ottoman cladding, see the [Herodian](jerusalem-temple.md), [Byzantine](jerusalem-byzantine.md) and [Ottoman](jerusalem-ottoman.md) studies.

The [Custody of the Holy Land excavation update, quarry and triporticus sections](https://www.custodia.org/en/news/the-holy-sepulchre-news-on-the-area-of-the-rotunda-and-the-hadrian-structure/) discusses the worked limestone and the space between the rotunda and basilica. The [plan comparison by Eugenio Alliata, figure 9](https://sbf.custodia.org/sites/default/files/2024-10/Alliata%20-%20Topografia%20Cristiana%20Gerusalemme.pdf#page=60) is useful for distinguishing early and Crusader phases. The reconstruction dates express broad architectural changes. They cannot settle the state of every aisle or the exact extent of an early quarry.

### Montefiore Windmill and Old City surveys

The [Mills Archive Trust, opening, erection account and paragraph before the 1933 photograph](https://millsarchive.org/2022/06/06/montefiore-windmill-jerusalem/) documents the 1857 project, decline after the 1870s and 2012 restoration. The treatment of the cap and sweeps in 1912 is conjectural. A small positional discrepancy from 1865 reflects the controls. The final story allows direct comparison of the two historic surveys with their models and with one another. The reported residuals concern different sets of check points.

## Meeting the modern plaza

The detailed 2026 wall and stepped plaza in the [Hurva and Cardo study](jerusalem-hurva.md) correspond to a short exposed section. The integration extends the existing masonry so the lower paving meets the upper platform. North and south buildings in this transition use approximate setbacks derived from [OpenStreetMap way 499210296](https://www.openstreetmap.org/way/499210296) and [way 291836691](https://www.openstreetmap.org/way/291836691). The arches, parapets, dressed faces and window rhythms are illustrative. The [description of the existing spaces in the 2016 report](https://www.timesofisrael.com/full-text-the-complete-version-of-the-western-wall-compromise-from-january-2016/) distinguishes the divided area below from the main public square. Screen position, rails and gaps are estimates. The viewer does not represent a particular day’s arrangements.

### Mughrabi ascent

[UNESCO’s 2007 technical mission, p. 2](https://whc.unesco.org/document/8721#page=2) describes the wooden bridge built in July 2005. [Jordan’s written statement of 24 July 2023, figure 81 and paragraphs 75–76](https://icj-web.leman.un-icc.cloud/sites/default/files/case-related/186/186-20230724-wri-03-00-en.pdf#page=163) places that elevated route beside the remains of the older approach and describes a steel base added in 2014. This submission represents one party’s position. The model uses only its account of the physical structure.

The 2026 local extract supplies [way 277508271](https://www.openstreetmap.org/way/277508271) and [way 748953237](https://www.openstreetmap.org/way/748953237). The centreline retains the bends, rotated into the local frame of the wall for mesh generation. The heights interpolate across the model’s eleven-metre grade change. The remnants take the place of simplified masses 394161626 and 394161625. The profile of the earth, boardwalk slope, slats, gate elevation, supports and surviving masonry are estimates. A centimetre-scale check against the input verifies a coordinate conversion only. It says nothing about the ground accuracy of the source.

### Beit HaLiba

The [2005–09 excavation, opening paragraphs and figures 1–2](https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=1219&mag_id=115&print=nopic) places the project roughly 100 m west of the wall, in the northwestern part of the plaza. The [2026 report on excavations farther south, opening and hewn rock cliff](https://publications.iaa.org.il/ha-esi/vol138/iss1/57/) distinguishes the later dig at 222191–209 E and 631504–553 N. Conversion of the earlier, rounded grid range gives a model centre around 222194 E, 631567 N in Israel TM Grid, approximately 222 m east and 24 m south of the scene origin. Positions within several metres remain uncertain.

[Ada Karmi-Melamede’s account in D+A, August 2022, Hebrew introduction and description of the steel frame](https://www.da-magazine.co.il/אדריכלות/בית-הליבה-אדריכלית-עדה-כרמי-מלמד/) explains the three levels, roughly 3,000 m² of floor area and a steel structure set above the archaeological remains. Compare the [illustrated exterior and interior, p. 181 in the PDF](https://www.alzaytouna.net/english/publications/PSR24_25/PSR-24-25_Full.pdf#page=181). The model places a light stone block with two rows of openings above a recessed entrance, with a low terrace rail. The footprint, openings, height and neighboring cliff treatments are schematic. It omits the underground remains. The viewer uses the general [OSM attribution and adapted database](core-geodata.md) for all of these horizontal controls. No source photographs are packaged as textures.

## Finding the same place

The index connects viewpoints by site. A connection can follow an approach rather than an individual building. The ancient quarry, early rotunda and later church at the Holy Sepulchre share a search result because each view examines the same area. The caption and research brief change with the active date. The visitor decides whether to retain the first camera or frame the other model. Viewpoint offsets above twelve metres are called out. The Ein Karem area is wider than a single building, and the competing Ascension positions need particular care. The separate Russian bell tower keeps its own entry.

The current Hebrew and Arabic search terms supplement the period studies. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied these terms through the same 15 December 2026 Geofabrik extract as the [base map](core-geodata.md). Thirty public landmarks have selected local names in the small, reusable [name table](/survey/jerusalem/names.json), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Each identifier records its node or way. The lookup uses the extract’s name:he and name:ar values, ignoring diacritics when matching. See [Jaffa Gate, node 561157424](https://www.openstreetmap.org/node/561157424), [Dome of the Rock, way 4709536](https://www.openstreetmap.org/way/4709536) and [Church of the Holy Sepulchre, way 1022672085](https://www.openstreetmap.org/way/1022672085). The table makes no claim about historical language use. In the earlier views only the author’s own period label appears. The [metropolitan gazetteer](core-gazetteer.md) describes the separately sourced views beyond the walls.

## From orbit to a date

The July 2004 [Blue Marble imagery](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) appears at two resolutions during the approach. The [daylight globe](core-orbital.md) and [regional source](core-satellite.md) use the same month. The orbital shader reuses the cropped regional texture with its geographic transform. Both the region and the global source are modern context. The cloud layers are illustrative, and the [surface motion check](core-cloudqa.md) tests their continuity. No weather feed is connected.

The [Black Marble 2016 product](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) would give much earlier cities present-day roads and light clusters. Atlas limits it to the 2026 view, with each side of a comparison evaluated separately. A dark area in an earlier year means that the light layer is omitted. It is not evidence that an earlier city lacked lighting.

In full orbit the lens leaves space for the time control. During descent it returns continuously to the local field of view. The camera and globe ray use the same projection shift, which returns to zero before ground imagery takes over. The Jerusalem pin uses the local tangent origin. It disappears over the horizon. At full orbit the timeline can select a period with only its metadata. Flying toward Jerusalem or requesting the locator prepares the selected geometry.
