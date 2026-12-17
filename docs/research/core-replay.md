# A December bookmark for Jerusalem

CORE-REPLAY, issue [#34](https://github.com/ariel-nathan/atlas/issues/34), agent `replay`, branch `core/replay`. This is a shared simulation utility with no geographic claim. Sources checked on 17 December 2026 in Jerusalem.

## Civil time

Jerusalem (ירושלים, القدس) is on winter time throughout December 2026. The National Physical Laboratory's [Hebrew notice of 21 October 2026](https://www.gov.il/he/pages/economy-news-winter-time-2026) identifies the 25 October change. The indexed text under מה המשמעות של שעון החורף describes the last-Sunday rule. I could read that excerpt only. In [IANA tzdb, asia](https://data.iana.org/time-zones/tzdb/asia), the `Asia/Jerusalem` zone's final entry has a base offset of two hours. The two `Zion` rules from 2013 add one hour in March and remove it in October ([version 2026f](https://data.iana.org/time-zones/tzdb/version) on consultation). The [Jerusalem clock table](https://www.timeanddate.com/time/zone/israel/jerusalem?year=2026), “Time Changes in Jerusalem Over the Years”, 2026 and 2027 rows, confirms UTC+02:00 from the October change until 26 March 2027.

Use the Gregorian civil day. Local midnight on 1 December is 30 November at 22:00 UTC. Local midnight on 1 January 2027, excluded, is 31 December at 22:00 UTC. Between those bounds the simulation has 31 days of 86,400 seconds, with no repeated or skipped hour. Save elapsed seconds in `[0, 2678400)`, including fractions. The browser's clock and time zone do not enter this calculation. Civil midnight is a simulation convention. A bookmark makes no inference about sunset, observance or real activity.

## Camera and simulation

The local tangent origin in [src/jerusalem/types.ts](../../src/jerusalem/types.ts) is 35.231° E, 31.777° N at model height 750 m. The target's x and z coordinates are metres east and south from that origin. Keep each within ±8,000 m, camera range within 2 to 28,000,000 m and pitch within 0.02 to 1.566 radians, inclusive. Preserve finite yaw from south towards east, including complete turns. These are camera controls chosen for the project. They do not describe city boundaries or survey accuracy.

A visit stores those five camera numbers, elapsed simulation time and an optional zero-based fictional resident index. Validate the index against the loaded population on read. The same index may refer to someone else if the population is reordered. Restoring these inputs cannot reproduce unrelated mutable state, guarantee identical pixels or recover an earlier engine. Glenn Fiedler's [Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/) (29 November 2014, “Determinism”) discusses the dependence of exact replay on the same initial state and input sequence.

## Portable representation

Version 1 uses `j1_x_z_range_yaw_pitch_time_person_`. In `#visit=j1_0_0_2_0_0.02_0_n_`, the camera targets the origin at local midnight and `n` means no selection. The last underscore makes a truncated resident number detectable. The codec accepts the value alone, up to 192 characters. This allows seven decimal tokens of up to 25 characters each plus the prefix and separators. [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986.html#section-2.3) (January 2005, §§2.3 and [3.5](https://www.rfc-editor.org/rfc/rfc3986.html#section-3.5)) defines unreserved characters and separates the fragment from resource retrieval. Fragments remain visible to readers of the link and page scripts. No storage or network access is needed here.

Use decimal JavaScript numbers at full precision. [ECMA-262, Number::toString](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-tostring) (§6.1.6.1.20, steps 2 and 5, note 1) explains round trips and the negative-zero exception. Spell negative zero explicitly. Omit any positive exponent sign so a literal plus cannot become a space during [form parsing](https://url.spec.whatwg.org/#concept-urlencoded-parser) (WHATWG URL Standard §5.1, step 3.4). Bound input length and reject malformed or out-of-period values as a whole. No outside data, code or assets are embedded.
