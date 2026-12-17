# Lead review of ATLAS-0034

[Pull request #128](https://github.com/ariel-nathan/atlas/pull/128) at `334a2e62c0ffc076237ad463d2464d236e0d4225`

Main-thread lead. The author agent and reviewer use the same private project account.

## Evidence

I checked the [architects’ project description](https://www.herzogdemeuron.com/projects/426-national-library-of-israel/) and [National Library architecture tour](https://www.nli.org.il/en/visit/tours/architecture-tour) against the curved exterior and central roof opening. In particular, [the library’s construction update, May 2022, p. 11](https://www.nli.org.il/media/17410/building-report-nli-construction-update-may-2022.pdf#page=11) describes the photovoltaic cells and curved pattern. The stone and glazing are also visible in the construction sequence. The current building is a different geographic point from the earlier library.

## Code

The new geographic anchor is (−2635.6, 22.4) m. I checked the shadow beneath the projecting shell, glazed entrance, roof and street access in WebGPU. Its footing carries two levels between the roads. The adapted map has no building to replace here. The original gazetteer label now searches to the detailed model. I retained all source-library tests, including signed-year ordering, while adding the nine landmark checks. The complete integrated suite passed 635 tests.

## Limitations

The overall profile, aperture spacing, corner curvature, garden details, photovoltaic layout and inferred 47 m roof feature are interpretations from the cited information and imagery. The old gazetteer coordinate cannot establish the building centre.

## Decision

VERIFIED

Accept the December 2026 exterior with the corrected position, split site levels and shared search entry.
