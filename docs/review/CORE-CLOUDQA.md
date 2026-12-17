## Claim

Closes #33

CORE-CLOUDQA · cloudqa agent · `core/cloudqa`. This shared renderer check adds no geographic claim. See [docs/research/core-cloudqa.md](https://github.com/ariel-nathan/atlas/blob/core/cloudqa/docs/research/core-cloudqa.md).

## Historical brief

The [Israel Meteorological Service, Jerusalem Centre, page 27](https://ims.gov.il/sites/default/files/inline-files/%D7%A2%D7%A8%D7%9B%D7%99%20%D7%98%D7%9E%D7%A4%D7%A8%D7%98%D7%95%D7%A8%D7%94%20%D7%A8%D7%91%20%D7%A9%D7%A0%D7%AA%D7%99%D7%99%D7%9D%202020-2006_1.pdf#page=27) gives seasonal context. Local climate averages and [Matt Eason's 2022 satellite texture](https://github.com/matteason/daily-cloud-maps/releases/tag/2022-07-27) cannot establish the clouds over Jerusalem in December 2026 or Amboise in autumn 1495. The test checks continuity in the shared orbital view. The brief identifies the existing NASA GIBS imagery and WebGPU measurement sources. This change ships no new imagery, runtime package or renderer code.

## Implementation and tests

`tools/cloud-check.mjs` observes WebGPU writes to the orbital camera during every measured animation frame, including the frames between controls. It runs all five speeds, pauses, jumps from 1 October to 1 December 1495 and back, then resumes. It also compares adjacent frames and the first and last images in a central canvas crop while time, camera and sunlight are stationary. Frame records go to `test-results/clouds/cadence.json`.

- `node --test tests/*.test.mjs` passed all 48 tests, including eight new regression cases in `tests/cloud-cadence.test.mjs`.
- `node tools/cloud-check.mjs http://127.0.0.1:5175/` correctly failed the original pilot. At 1×, 22 of 34 successive frames repeated the clock input. At 3600×, 30 of 34 repeated it. During pause, 35 of 35 crop comparisons were identical.
- `node tools/cloud-check.mjs http://127.0.0.1:5617/` passed with the companion atmosphere implementation and the pilot's original mask on headless Edge at 1280 × 800. Across 365 frames the median callback interval was 6.1 ms and the 95th percentile was 6.2 ms. One 54.5 ms interval exercised the 50 ms cap. The worst discrepancy between expected and observed phase was 0.0002 ms. All 35 paused crop comparisons changed, with peak change per millisecond at 1.0342 times the median.

## Main-thread review

This is the author's check. Run the CLI on the integrated Vite development server with the updated atmospheric clock and orbital maps. It requires the development global and the normalized phase in float 3 of the orbital camera. Results measure callback intervals and submitted pixels. They cannot certify physical display refresh, ground-level weather or the Jerusalem view itself. The lead reviews this exact commit.
