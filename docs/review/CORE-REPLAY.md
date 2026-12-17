# CORE-REPLAY · Restore a Jerusalem visit from a URL fragment

## Claim

Closes #34

Agent `replay` authored this shared utility on `core/replay` for Jerusalem in December 2026. [Issue definition](https://github.com/ariel-nathan/atlas/blob/core/replay/docs/issues/CORE-REPLAY.json). The change has no geographic claim or ledger entry.

## Historical brief

[docs/research/core-replay.md](https://github.com/ariel-nathan/atlas/blob/core/replay/docs/research/core-replay.md) traces the UTC+02:00 interval to [IANA's Asia/Jerusalem zone and 2013 Zion rules](https://data.iana.org/time-zones/tzdb/asia) and the [Jerusalem table for 2026 and 2027](https://www.timeanddate.com/time/zone/israel/jerusalem?year=2026). Version 1 accepts elapsed seconds from local midnight on 1 December up to, but excluding, midnight on 1 January. Resident IDs refer to fictional people. Saved times are simulation inputs.

## Implementation and tests

- `src/jerusalem/bookmarks.ts` exports `Visit`, `encodeVisit` and `decodeVisit`. Full-precision decimals preserve camera values and fractional seconds. The fragment stores a target in local east and south metres, range from 2 m to 28,000 km, yaw and pitch in radians, elapsed seconds and a nullable resident index. No dependencies, copied assets, storage or UI changes.
- Pass the bare fragment parameter value and the current population count to the decoder. Invalid caller state throws `RangeError` on encoding. Invalid or unsupported links and stale indices return `undefined` on decoding.
- `node --test tests/jerusalem-replay.test.mjs` passed 5/5 under Node 26.13.0, including runs with `TZ` set to Asia/Jerusalem, America/New_York and Pacific/Auckland. Tests span both camera limits, the adjacent seconds outside December, exact fractional values, signed zero, URL parsing, malformed input and resident checks.
- `tsc --ignoreConfig --strict --noEmit --target ES2023 --module ESNext --moduleResolution bundler src/jerusalem/bookmarks.ts` passed. A separate seeded Node check restored 20,000 sampled visits and rejected all copies missing the last character in 75.5 ms including generation and assertions. The longest sampled value was 131 characters.

## Main-thread review

The lead owns URL handling and visual checks on the integrated revision. This submission restores the seven inputs only. A changed population order may silently assign the same index to a different simulated resident. The fragment is readable and editable, and a valid edit can change the view. The author has not verified the integrated simulation or recorded a review decision.
