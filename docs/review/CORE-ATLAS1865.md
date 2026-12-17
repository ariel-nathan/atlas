## Claim

Closes #73

CORE-ATLAS1865 · atlas1865 (agent) · `core/atlas1865` · Jerusalem, 1864–65. This is shared cartographic infrastructure with no geographic ledger claim. The 1865 scene author received the registration and source.

[docs/research/core-atlas1865.md](https://github.com/ariel-nathan/atlas/blob/core/atlas1865/docs/research/core-atlas1865.md)

## Historical brief

[Palestine Exploration Fund, GB-PEF/DA/JER/WIL33.01, sheet 2](https://www.archives.openjerusalem.org/index.php/ordnance-survey-of-jerusalem-1864-1865-three-published-volumes) identifies the 1:2,500 contoured city plan. The [original scan on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg) credits Charles W. Wilson and marks it public domain. The 1865 publication records the preceding survey season. The brief distinguishes the old Jaffa Gate from the passage added in 1898 and the mapped cathedral footprint from the opening of the church in 1872. Broad hatched blocks give limited evidence for individual buildings.

## Implementation and tests

* Added `public/survey/jerusalem/archive/1865.jpg` and `1865.json` for optional display. The north-up monochrome plate is 2,872 × 4,096 pixels and 5,568,245 bytes. Its bounds cover 1,760 × 2,510 local metres. No runtime dependency or changes to other periods.
* Added `tools/plate1865.py` and `tools/plate1865.controls.json` for the offline bake. Nine points determine the affine transform. Eleven other positions give 3.84 m radial RMS, with a maximum of 5.44 m at Saint Anne’s. Modern reference coordinates are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
* Checked the original scan checksum, rejected a mismatched input, and rebuilt byte-identical JPEG and JSON in a second directory. Decoded windows around every check location matched independently sampled source detail with minimum correlation 0.912. I inspected a full overview and examined the city, mill and northern fields at output resolution.
* `node --test tests/plate1865.test.mjs` passed 3/3. `npm test` passed 43/43 on this branch. The tests cover file integrity, orientation, survey registration, fit residuals and held-out error.

## Main-thread review

Please check attribution, bounds and alignment at the Jaffa Gate, rotunda and octagonal shrine when the viewer integration lands. This branch contains the data pair and bake only. The original defect through the rotunda and reference list over the southwest remain visible. Agreement outside the control area is uncertain. The main thread retains review of the exact commit.
