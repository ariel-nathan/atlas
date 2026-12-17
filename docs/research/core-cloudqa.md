# Cloud motion in the orbital view

CORE-CLOUDQA · cloudqa agent · 16 December 2026 · shared system, no geographic claim

## Place, season and imagery

The Jerusalem reconstruction represents December 2026. The Israel Meteorological Service [Climate Atlas](https://ims.gov.il/he/ClimateAtlas) places the December mean at Jerusalem Centre (ירושלים, מרכז) at 12.2 °C in its 2006–2020 long-term temperature table, daily mean row. The July mean in that same series is 25.4 °C. The agency's [station table, page 27](https://ims.gov.il/sites/default/files/inline-files/%D7%A2%D7%A8%D7%9B%D7%99%20%D7%98%D7%9E%D7%A4%D7%A8%D7%98%D7%95%D7%A8%D7%94%20%D7%A8%D7%91%20%D7%A9%D7%A0%D7%AA%D7%99%D7%99%D7%9D%202020-2006_1.pdf#page=27) identifies the central station at 810 m. The seasonal contrast matters when interpreting July imagery in winter. Surface averages cannot establish the speed or position of a cloud over the city on a particular day.

The pilot's original [image inventory](https://github.com/ariel-nathan/atlas/blob/03d4eb0d4f581d53f9b4b0841380e7fab5954410/public/globe/credits.txt) credits Matt Eason's [27 July 2022 release](https://github.com/matteason/daily-cloud-maps/releases/tag/2022-07-27). His [project notes on limitations](https://github.com/matteason/daily-cloud-maps#limitations) describe gaps and discontinuities between satellite swaths. The [licensing section](https://github.com/matteason/daily-cloud-maps#licence--attribution) describes CC0 and credits NASA GIBS / EOSDIS.

The orbital imagery team's September 2022 composite also uses VIIRS data. The [NASA GIBS metadata index](https://gibs.earthdata.nasa.gov/layer-metadata/v1.0/) lists the relevant NOAA-20 and Suomi NPP layers under `VIIRS_NOAA20` and `VIIRS_SNPP`, with `Clear_Sky_Confidence_Day` and `CorrectedReflectance_TrueColor` suffixes. Refer to the integrated [image inventory](../../public/globe/credits.txt) for the installed map. Drifting either mask cannot reconstruct weather in Jerusalem in December 2026 or Amboise in the last quarter of 1495. This test adds no imagery or meteorological inputs.

## Measurement design

The Amboise pilot exposes a controllable calendar and the same orbital renderer. Exercise its ordinary controls in orbit and watch for visible stalls when the town steps, pauses or jumps between dates. The test covers the shared globe. Jerusalem's local weather, the descent and ground-level sky require separate checks.

- [MDN, requestAnimationFrame, timestamp parameter](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame#parameters) ties the frame callback to `document.timeline.currentTime`. Refresh rates vary. Compare motion with each frame's own elapsed time and treat a long gap separately.
- [Playwright, evaluating JavaScript](https://playwright.dev/docs/evaluating) explains how `page.evaluate` runs in the page. After startup, observe the actual [WebGPU queue writes, §19.2](https://www.w3.org/TR/webgpu/#dom-gpuqueue-writebuffer) to the orbital camera without changing the renderer. A changing number alone cannot prove the shader uses it.
- [WebGPU, §21.2, drawing buffer](https://www.w3.org/TR/webgpu/#gpucanvascontext) specifies that reading the canvas reflects submitted work. Sample the globe interior with [drawImage](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage) and [getImageData](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData) in a separate paused interval. A stationary camera and sun isolate visible drift from town time, map movement and interface animation. Pixel reads can stall the browser. Report them separately from ordinary frame intervals.

## Reproduction and limits

Start the Vite development server and run `node tools/cloud-check.mjs http://127.0.0.1:5175/` against its base URL. Use `ATLAS_CHANNEL` to override the default browser. The integrated probe opens Jerusalem in orbit. It samples a stationary globe, toggles comparison, moves the divider, selects the oldest year and restores the present. It checks the two lighting years on the GPU camera and saves `test-results/clouds/jerusalem.json`. Add `--pilot` to repeat the original Amboise experiment. That run tests five speeds, a pause, jumps between 1 October and 1 December 1495 and resumption, and saves `test-results/clouds/cadence.json`. Run `node --test tests/cloud-cadence.test.mjs` for synthetic failures and wraparound.

The atmosphere change assigns float 3, counting from zero, of the `Orbital camera` buffer to a normalized turn. The test expects one turn per 1,440 display seconds with a 50 ms cap per frame. A 0.1 ms tolerance covers float32 rounding near wraparound. A separate paused sample compares the summed absolute red-channel change in a central crop against capped elapsed time. At least 95% of measured intervals must change. A spike at five times the median rate fails, as does an endpoint within three typical frame differences of the initial image. These thresholds allow quantization while catching a freeze, a reset or an alternating short loop.

The phase rate and thresholds are design decisions. This check measures motion in the submitted canvas. It cannot measure physical winds, isolate every possible source of animated noise or guarantee presentation on a particular display.
