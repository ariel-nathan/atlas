# December sunlight in Jerusalem

CORE-SOLAR is shared infrastructure for 1–31 December 2026. Solar is the authoring agent. This work adds no geographic claim. The references below were consulted on 17 December 2026 UTC. The model gives a reproducible prediction for the simulation.

## Place and clock

Use the survey's WGS84 origin at 31.777° N, 35.231° E, defined by `ORIGIN` in [types.ts](../../src/jerusalem/types.ts). One direction lights the entire city. The reference height of 750 m belongs to the map. A hill or street can have a very different visible horizon, so use a level astronomical horizon for the clock.

The [IANA time zone database](https://data.iana.org/time-zones/tzdb/asia) gives a two-hour base offset in the Asia/Jerusalem zone and ends summer time on the last Sunday of October under the Zion rules in force since 2013. The [Jerusalem clock history](https://www.timeanddate.com/time/zone/israel/jerusalem?year=2026) lists the switch to UTC+02 on 25 October 2026 and the return to UTC+03 on 26 March 2027 in its 2026–27 rows. For the whole Gregorian survey month, count uniform local seconds starting at midnight on 1 December, equivalent to 30 November 22:00 UTC. Stop the survey at midnight on 1 January 2027. The arithmetic also works on adjacent days under the same fixed winter offset.

## Local checks

The [Time and Date Jerusalem table](https://www.timeanddate.com/sun/israel/jerusalem?month=12&year=2026), rows 1, 15, 21 and 31 and the footnotes for December 2026, gives local rise, set, bearings, civil twilight and meridian transit. It puts the earliest sunset on the 3rd, well before the solstice at 22:50 on the 21st. Around the solstice the Sun rises in the southeast, crosses the southern meridian about 23 minutes before civil noon at just under 35° elevation and sets in the southwest. The near minimum in day length spans the 21st and 22nd. By the 31st, evenings have gained several minutes while mornings still get darker at a fixed early hour.

A second check comes from the Hebrew [Jerusalem calendar for 21 December 2026](https://thekotel.org/he/143202/date/2026-12-21/), in the section headed זמני היום עבור ירושלים לתאריך 21/12/2026. That section credits Hebcal. It gives 06:35 for זריחה and 16:39 for שקיעה. Its explicitly marked −6° dawn and sunrise are each a minute later than Time and Date's. The difference is small enough for rounding and choice of city point to matter. Compare to the published minutes with a one-minute tolerance. Keep other religious definitions of dawn and nightfall separate from civil twilight.

The final row for [30 November 2026](https://www.timeanddate.com/sun/israel/jerusalem?month=11&year=2026) and first row for [1 January 2027](https://www.timeanddate.com/sun/israel/jerusalem?month=1&year=2027) supply checks just outside the survey. Crossing either boundary should change the date of the reported events and preserve continuous motion of the Sun.

## Calculation and limits

Use the U.S. Naval Observatory's [approximate solar coordinates](https://aa.usno.navy.mil/faq/sun_approx), equations from days since J2000 through the equation of time. This adapts the method on page C5 of *The Astronomical Almanac*. The observatory estimates about one arcminute of coordinate error near this epoch. Treat UTC as a proxy for universal time. Evaluate the changing declination and equation of time even within a day. Convert mean local time to solar time with east longitude and the equation of time. Rotate the direction into east, up and south using the [local hour angle and altitude equations](https://aa.usno.navy.mil/faq/alt_az). Return the geometric centre altitude in degrees, without atmospheric bending.

For each local date solve the two horizon crossings separately using [USNO's definitions](https://aa.usno.navy.mil/faq/RST_defs), under “Technical Definitions and Computational Details”. The standard 50 arcminutes below horizontal combine an average solar radius of 16 arcminutes and atmospheric refraction of 34 arcminutes. At the quoted clock times the simulated centre should therefore still be slightly below horizontal. Actual visibility can change by minutes with refraction, slope, skyline and observer height. Omit local horizon dip, solar parallax, weather and street shadows from this calculation.

The renderer gets a smooth brightness weight from zero at the civil twilight limit (−6°) to one at +6°. The upper limit and curve are artistic choices. The weight describes sky brightness for blending and provides no estimate of irradiance. Only the formulae and selected factual test values inform this original code. No calendar, external library, images or runtime data are bundled.
