# A street locator for Jerusalem in December 2026

CORE-MINIMAP · minimap agent · shared interface · street sources checked 16 December 2026

## Streets at walking distance

At Jaffa Gate (שער יפו, باب الخليل) a visitor can walk from the Mamilla shops to the gate plaza and on towards the museum. The [Tower of David Museum, דרכי הגעה](https://www.tod.org.il/directions/) describes a walk of about 200 m from the gate and mentions a ramp beside stairs. The Hebrew directions are undated. The distance describes the walk, so a straight line of that length would be a poor way to locate the entrance. A 250 m wide view at walking scale gives a useful comparison with this short trip.

The [Jerusalem Tourism Cluster, Trail 1, item 7](https://enjoyjerusalem.org/sites/default/files/t1.pdf#page=2) places Jaffa Gate in the western wall near the citadel and dates the gate to 1538. The guide itself is undated. The survey encodes the wall as a line alongside roads. Draw this architectural feature in a distinct stone tone.

Within the Old City a single block can contain several distinct market lanes. [PalVision, November 2022, study of the Khawajat and Lutheran Church markets](https://palvision.ps/wp-content/uploads/2022/12/%D8%AA%D9%82%D9%8A%D9%8A%D9%85-%D8%A7%D9%84%D8%AC%D8%AF%D9%88%D9%89-%D8%B9%D8%B1%D8%A8%D9%8A.pdf#page=26), figure 1 on printed page 14 and سوق الخواجات on page 24, places the cloth merchants near two junctions in a group of three markets. The street photographs show the contrast between a narrow roofed passage and an open lane. Keep mapped footways in front of roof footprints so a visitor can follow their course on this flat map.

The Hebrew University Urban Clinic hosts [תחבורה בעיר העתיקה](https://urbanclinic.huji.ac.il/sites/default/files/urbanclinicheb/files/hgshh_svpyt_myrb_styyn.pdf#page=3), slides רשת הדרכים and נגישות בעיר העתיקה. The first relates an older Roman grid to present crooked lanes, dead ends, slopes and stepped paving. The second shows how ramps fit into that terrain. The slides are undated in the copy consulted. [Access Israel, 23 March 2024, opening paragraphs and Accessible JLM](https://aisrael.org/en/useful-info/accessible-tourism/the-old-city-of-jerusalem/) describes partial adaptations and a separate accessible route map. A staircase and a ramp can be close together. Their proximity in plan says little about passability. A click moves the simulated view and makes no claim about a route or current access.

## Survey and drawing conventions

The earlier accounts guide the choice of scale and symbols for the December 2026 scene. They cannot establish street conditions in that month. There is no interpolation between historical periods, no crowd or vehicle count and no live feed.

The supplied Jerusalem `Plan` is the sole geometry source. The preview used to check this control comes from Geofabrik's [regional directory, file dated 15 December 2026](https://download.geofabrik.de/asia/israel-and-palestine/index.html) and [archived OpenStreetMap extract](https://download.geofabrik.de/asia/israel-and-palestine/israel-and-palestine-261215.osm.pbf). The importer's cut-off is 21:21:14 UTC that day. It dates the database snapshot. Contributors surveyed individual features at different times. The locator uses horizontal geometry only and ignores the height estimates.

`src/jerusalem/types.ts` defines the local origin at 35.231° E, 31.777° N, height 750 m. East and south in tangent metres map directly to right and down. Keep north up. When the camera sits due east of its target it looks west, so the gold arrow points left. A scale in metres measures horizontal displacement. At greater distances generalize the streets and limit width to 5 km.

The [OpenStreetMap highway key, Special road types and Paths](https://wiki.openstreetmap.org/wiki/Key:highway#Paths) distinguishes pedestrian streets, footways, steps and paths. Preserve a distinct mark for steps when that class survives the import. Stroke widths express visual hierarchy. The green tint groups gardens, recreation grounds and other open land. Pale brown denotes public paving where supplied. The drawing rounds positions to decimetres. The modern map omits individual buildings beyond 1 km width and the finest paths, steps and paved areas beyond 2.2 km. Omitted passages, multiple levels and survey gaps remain possible. The interface draws no administrative boundaries.

## Independent reconstructions

For a reconstruction, the host calls `createLocator(plan, navigate, {historical:true})` with its own plan for the chosen period. The label reads “Historical reconstruction”. A few lanes and walls may be the only available geometry, so even at the widest view the map keeps minor paths visible. No modern plan fills a historical gap. The evidence for any specific earlier layout belongs to its scene author. A synthetic lane and wall tested the interface without making a historical claim.

## Opening the map

Reuse one immutable plan per geometry snapshot. The weak cache stores the spatial index and one recent set of paths per plan. It holds no active controls once the subscribers have finished or closed. Each panel keeps its camera state. Plans with at most 1,024 indexed features draw synchronously. Larger plans use [scheduled browser tasks](https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/postTask) where available and a short timer otherwise. A task checks the clock every 128 shapes and aims to yield after 2 ms. One expensive feature or the final SVG assembly can exceed that target. Closing the last panel during the build pauses it. The camera marker, keyboard commands and pointer coordinates work while the streets load.

On 17 December 2026 I compared the original commit `a355c02` with the revised control in isolated headless Edge runs. The preliminary modern plan supplied 66,289 buildings, 32,231 ways and 3,887 areas. Both runs mounted a 300 × 160 CSS pixel locator, called `update(0, 0, 40, Math.PI / 2)`, forced SVG layout with `getBBox()` and waited for the paths. Then each run disposed and remounted the control nine times against that same plan.

| Measurement | Original | Revised |
| --- | ---: | ---: |
| Initial synchronous script | 112.8 ms | 1.6 ms |
| Initial controls including forced layout | 126.6 ms | 14.6 ms |
| First complete path data observed | 127.3 ms | 135.6 ms |
| Median reopen script | 24.6 ms | 0.6 ms |
| Median reopen including forced layout | 25.7 ms | 1.2 ms |

The first street drawing now arrives asynchronously. In the revised run, 25 tasks took a median of about 2 ms. The longest took 6.9 ms. Both drawings had 117,868 characters of plan path data. The modern control accepted a click and an arrow key before that data arrived. A first move to a different 5 km view took 9.5 ms of script and 12 ms including layout. These local samples depend on scheduling, font loading and machine load. They exclude the host scene and screen painting.

## Credit

Modern map data © OpenStreetMap contributors, [Open Database License](https://www.openstreetmap.org/copyright). Follow the OpenStreetMap Foundation's [Attribution text and Interactive maps](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Interactive_maps) by keeping the linked credit visible beside the drawing at all scales. The contributor data is supplied by the scene. This issue adds original SVG styling and no database, tiles, traced map or copied artwork.
