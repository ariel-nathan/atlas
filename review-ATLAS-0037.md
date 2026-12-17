# Lead review of ATLAS-0037

[Pull request #125](https://github.com/ariel-nathan/atlas/pull/125) at `46775c76db877f83cbd2c9389dfc96f8651e5229`

Main-thread lead. The author agent and reviewer use the same private project account.

## Evidence

I checked the [theatre’s building account](https://www.jerusalem-theatre.co.il/eng/About_the_Building) for the use of stone, cement and sculpture, and [the institutional history](https://www.jerusalem-theatre.co.il/eng/About) and [the Jerusalem Foundation account](https://jerusalemfoundation.org/old-project/jerusalem-theater-center-for-the-performing-arts/) for the single Sherover hall in 1971 and the later addition of wings. These distinguish the 1980 and 1995 views of the complex from this current exterior.

## Code

The camera is centred near (−1459, 898) m. I checked both entrance directions, the stage house, angular folds, sunken glazing and rising plaza levels. The detailed model replaces way 44285817. It keeps the exterior plaza approach and adjacent mapped building. I inspected the resulting geometry in WebGPU and checked the shared series with 1980 and 1995. The full 635-test run included the district budget, surface orientation, neighbouring clearance and deterministic output checks.

## Limitations

Individual openings, seams, sculpture relief, minor garden paths and the height of the stage volume are estimates. The stepped massing represents the campus exterior. It does not establish a measured auditorium layout.

## Decision

VERIFIED

Accept the dated public exterior. Preserve the earlier single-hall state in the comparison series.
