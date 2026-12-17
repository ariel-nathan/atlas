## Claim

Closes #73

CORE-ATLAS1865 · atlas1865 (agent) · `core/atlas1865` · Jerusalem, 1864–65. This is shared cartographic infrastructure with no geographic ledger claim. The 1865 scene author received the registration and source.

[docs/research/core-atlas1865.md](https://github.com/ariel-nathan/atlas/blob/core/atlas1865/docs/research/core-atlas1865.md)

## Historical brief

[Palestine Exploration Fund, GB-PEF/DA/JER/WIL33.01, sheet 2](https://www.archives.openjerusalem.org/index.php/ordnance-survey-of-jerusalem-1864-1865-three-published-volumes) identifies the 1:2,500 contoured city plan. The [original scan on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) credits Charles W. Wilson and marks it public domain. The 1865 publication records the preceding survey season. The brief distinguishes the old Jaffa Gate from the passage added in 1898 and the mapped cathedral footprint from the opening of the church in 1872. Broad hatched blocks give limited evidence for individual buildings.

Sheet 1, the 1:10,000 environs map, extends the view west to Mamilla and the Monastery of the Cross and east to the Mount of Olives. The [National Library of Israel, Eran Laor Cartographic Collection](https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI) identifies the [colour scan](https://commons.wikimedia.org/wiki/File:Charles_William_Wilson,_Ordnance_Survey_of_Jerusalem_%28FL47890604_2368217%29.jpg) as public domain. I excluded the Stanford copy because its [IIIF licence and attribution fields](https://purl.stanford.edu/pc094nm9075/iiif/manifest) disagree. The brief discusses the period name of the Mamilla reservoir and why later structures at Sheikh Jarrah complicate the northern check.

## Implementation and tests

* Added `public/survey/jerusalem/archive/1865.jpg` and `1865.json` for optional display. The north-up monochrome plate is 2,872 × 4,096 pixels and 5,568,245 bytes. Its bounds cover 1,760 × 2,510 local metres. No runtime dependency or changes to other periods.
* Added `tools/plate1865.py` and `tools/plate1865.controls.json` for the offline bake. Nine points determine the affine transform. Eleven other positions give 3.84 m radial RMS, with a maximum of 5.44 m at Saint Anne’s. Modern reference coordinates are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
* Checked the original scan checksum, rejected a mismatched input, and rebuilt byte-identical JPEG and JSON in a second directory. Decoded windows around every check location matched independently sampled source detail with minimum correlation 0.912. I inspected a full overview and examined the city, mill and northern fields at output resolution.
* Added `1865-wide.jpg` and `1865-wide.json` independently of the city files. The 4,096 × 2,989 colour crop covers 4,180 × 3,050 m and takes 4,724,707 bytes. The offline `tools/plate1865-wide.py` uses its own controls. It closes only 19–30 unprinted source rows of mounting cloth per column and checks both adjoining rows for pixel equality before resampling. A faint line remains.
* Ten controls fit the environs sheet. Eleven withheld positions give 5.06 m radial RMS, including Mamilla Pool at 3.96 m, the Chapel of the Ascension at 6.36 m and the approximate Sheikh Jarrah compound comparison at 7.78 m. I verified the checksum rejection, byte-identical rebuild and eleven check windows with minimum correlation 0.990. I inspected the crop, both panels and the join at full resolution.
* `node --test tests/plate1865.test.mjs` passed 6/6. `npm test` passed 46/46 on this branch. The tests cover file integrity, orientation, survey registration, the mounting correction, fit residuals and held-out error.

## Main-thread review

Please check the linked credits and alignment at Jaffa Gate, the rotunda, Mamilla and the Mount of Olives when the viewer integration lands. The city plan takes precedence where the sheets overlap. Its original defect through the rotunda and the reference list over the southwest remain visible. The upper panel on the environs sheet has a single fit point and a single check. Agreement beyond the controls is uncertain. This branch adds offline data, tools, documentation and tests only. The main thread retains review of the exact commit.
