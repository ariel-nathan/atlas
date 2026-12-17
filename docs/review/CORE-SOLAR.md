## Claim

Closes #30

The solar agent authored CORE-SOLAR on `core/solar` for Jerusalem in December 2026. This shared system has no geographic ledger claim. The research brief is [docs/research/core-solar.md](https://github.com/ariel-nathan/atlas/blob/core/solar/docs/research/core-solar.md).

## Historical brief

The [Asia/Jerusalem zone and Zion rules](https://data.iana.org/time-zones/tzdb/asia) place the survey month at UTC+02. At the WGS84 survey origin, solar noon moves from about 11:28 to 11:42. The clock and direction checks use the [Jerusalem solar table](https://www.timeanddate.com/sun/israel/jerusalem?month=12&year=2026), rows 1, 15, 21 and 31, and the [Hebrew calendar for 21 December](https://thekotel.org/he/143202/date/2026-12-21/), entries for sunrise and sunset. The solstice sunrise minutes differ by one. The model gives about 06:35 and sunset about 16:39 that day.

The calculation follows [USNO solar coordinates](https://aa.usno.navy.mil/faq/sun_approx), from J2000 through the equation of time, with the 50 arcminute horizon convention in [USNO's technical definitions](https://aa.usno.navy.mil/faq/RST_defs). Map height, hills, buildings and weather can change first and last visibility from the street. The simulation uses one level horizon across the city.

## Implementation and tests

`src/jerusalem/solar.ts` provides a direction toward the Sun in east, up, south order, geometric altitude in degrees, a daylight weight and decimal local rise and set hours. Time starts at midnight on 1 December. The smooth blend from −6° to +6° is an artistic choice. The fixed winter offset limits the supported dates. The code requires no network, additional packages or imported assets. No renderer or Amboise files changed.

- `node --test tests/jerusalem-solar.test.mjs` passed all five tests. These include checks immediately before and after December, both crossings for every local date, seasonal extrema, direction and twilight.
- `node --test tests/*.test.mjs` passed 45 of 45 on Node 26.13.0.
- `tsc --noEmit` passed with the shared dependency directory supplied through `--typeRoots`.
- Five timed runs after warmup took 58–61 ms each for 100,000 samples evenly spread over the month on the author machine. This measures the mathematical function alone.

## Main-thread review

This is an agent submission for review on its exact commit. During renderer integration, check both orbital and street views for a southeastern sunrise, southern transit, southwestern sunset and continuous twilight. Those visual checks remain with the lead.
