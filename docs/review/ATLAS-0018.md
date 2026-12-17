## Claim

Closes #71

The mandate agent authored [ATLAS-0018](https://github.com/ariel-nathan/atlas/issues/71) on `history/jerusalem-mandate`. See the [ledger assignment](https://github.com/ariel-nathan/atlas/blob/atlas-claims/registry.json) and the [research brief](https://github.com/ariel-nathan/atlas/blob/history/jerusalem-mandate/docs/research/jerusalem-mandate.md) at `docs/research/jerusalem-mandate.md`.

The claim covers Jerusalem, 35.146–35.316° E and 31.705–31.849° N, from 1 January 1945 up to 1 January 1946, exclusive.

## Historical brief

* The [Survey of Palestine’s Old City sheet](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171/NLI), 100 m grid and index, underlies `oldCity.ts`. A 1945 revision of a 1936 plan cannot date each individual house. Outside the walls, `outer.ts` and `institutions.ts` draw on the [four sheets at 1:10,000](https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_1945-46_map_of_Jerusalem_1-10,000). Survey and publication span several years. The brief gives each sheet’s registration controls.
* The [December 1930 report](https://unispal.un.org/pdfs/59A92104ED00DC468525625B00527FEA.pdf), §II and Appendix V, and Old City J9 establish the short, roughly 4 m wide pavement between the Western Wall and the Mughrabi Quarter. In `quarters.ts` and `east.ts`, houses, a courtyard wall and masonry enclose that space. The [1931 aerial view](https://www.loc.gov/item/2006686289/) and [Michigan catalogue item 275](https://image-database.nes.lsa.umich.edu/items/show/275), description, inform the eastern precinct and its lead roof.
* Compare the 1912 and 1965 views at Jaffa Gate and beside the two synagogues in Old City K6–K7. The [clock was removed in 1922](https://www.megalim.org.il/wp-content/uploads/2020/07/Kenes9_Gurevich_en.pdf#page=9). The [Hurva](https://jerusalemfoundation.org/old-project/hurva-synagogue/), paragraphs 1–3, and [Tiferet Yisrael](https://meyda.education.gov.il/files/Tiyulim/goren.pdf#page=10), entries 8–9, both still stood in 1945. The braces at the Holy Sepulchre in `churches.ts` follow [Matson negative 03256](https://hdl.loc.gov/loc.pnp/matpc.03256), 1944.
* Along Julian’s Way the [YMCA account](https://www.ymca3arches.com/history-and-architecture), paragraphs 1–4, fixes the tower height. A [1931 photograph of the King David Hotel](https://omp.charlotte.edu/library/catalog/download/10/16/254-1?inline=1#page=27), fig. 10, shows multiple tiers of windows. I followed the photograph over a later two-storey description for `julian.ts`. The full comparison and additional source locators are in the brief.

## Implementation and tests

The new period in `src/jerusalem/periods/mandate.ts` and its companion directory provide 142 zones, 101 traces, two terrain pads, 57 secondary building volumes and 22 detailed landmarks. The custom meshes together have 275,486 vertices and 138,692 triangles before shared terrain and housing. All geometry is original. The government sheets are public domain as catalogued on Commons. No image files, external dependencies or changes to other years are included.

All six period tests passed. The repository suite passed all 46 tests in about 7.3 seconds. TypeScript reported no errors.

```sh
node --test tests/jerusalem-period-mandate.test.mjs
node --test 'tests/*.test.mjs'
tsc --ignoreConfig --moduleResolution bundler --target es2023 --module esnext --strict --allowImportingTsExtensions --noEmit --noUnusedLocals src/jerusalem/periods/mandate.ts
```

I inspected the individual models in a local CPU preview at 43° vertical field of view and 0.55 radians pitch. At 1.65 m eye height, look north along the pavement from its south end, then north from the parvis toward the braced doors. The preview isolates the architecture. It omits the shared terrain and generated houses. The full WebGPU view and frame rate remain for integration review.

Room divisions, façade colours, many heights and both grades along the retaining face are estimates. The outer survey may displace a street frontage by tens of metres. Peripheral villages and agriculture are selective.

## Main-thread review

Pending independent review of this commit. Please check both pavement levels, clearance at the gates and the alignment of the survey layer before comparing the adjacent years.
