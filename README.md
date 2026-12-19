# Atlas · Jerusalem through time

[Explore Atlas](https://atlas.arielnathan.com/) · [Fly to Jaffa Gate](https://atlas.arielnathan.com/?intro=1) · [Watch the 15-second tour](https://atlas.arielnathan.com/launch/) · [Find an open project](https://github.com/ariel-nathan/atlas/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22help%20wanted%22)

![Jerusalem through time, 1700 BCE to 2026 CE](public/launch/jerusalem.jpg)

Atlas lets you keep a camera over one place and see what changed. Fly from Earth to Jerusalem, find a landmark, then drag the timeline or compare two dates. You can slide a historical map over the reconstruction and open the research behind it.

**Jerusalem is the reference project.** There are 24 selected dates from 1700 BCE to 2026 CE, with 72 comparisons across 21 place stories. Each date represents a documented period. The timeline gives each stop the same space, regardless of how many years separate it from the next one.

On your first visit, follow the flight to Jaffa Gate in 1912 or select **Skip intro**. Choose **Compare with 1935** and drag the divider across the clock. The flight respects reduced motion. Shared views open at their chosen date. A recent WebGPU browser with graphics acceleration is required for the interactive city.

## Start the viewer

Use Node 24 or newer, npm and a browser with WebGPU enabled. From the repository root, run

```sh
npm ci
npm run dev -- --strictPort
```

Open [the viewer](http://127.0.0.1:5175/) or [fly in from orbit](http://127.0.0.1:5175/?tour=1). The first run builds the local research library and about 1.1 GiB of reusable scene data in `.atlas-cache/`. A stale entry falls back to local generation. Production builds create their scenes in the browser.

### Desktop and mobile graphics

The sun button opens **Graphics**. **Auto** selects Mobile for phones and touch tablets and Desktop for a mouse-driven computer. Choose a profile, then **Apply and reload this view** to remember it on this browser. The dates, split, camera and sun time carry over. A shared view leaves the recipient’s graphics choice alone.

| Profile | Rendering and memory |
| --- | --- |
| Desktop | Four-sample antialiasing, full house meshes, sharper shadows on larger adapters, full archive scans and a larger scene cache |
| Mobile | Adaptive resolution up to one megapixel, single-sample rendering, instanced houses with close detail, smaller map textures and bounded caches |

To compare on one machine, open [Mobile](http://127.0.0.1:5175/?quality=mobile&year=1912) and [Desktop](http://127.0.0.1:5175/?quality=desktop&year=1912). For timing comparisons, use a production build. The development server has a separate, much larger desktop cache.

### Three ways to explore

| Question | Open on the local server | What to do |
| --- | --- | --- |
| Where did the clock tower go? | [Jaffa Gate in 1912 and 2026](http://127.0.0.1:5175/?story=jaffa) | Drag the divider across the roofline. |
| What changed around Damascus Gate? | [The shops in 1935 and the square in 1945](http://127.0.0.1:5175/?story=damascus&chapter=4) | Move the divider across the two sides of the approach. Check the dated photograph in the brief. |
| How closely does the model follow the survey? | [1865 map and present city](http://127.0.0.1:5175/?year=1865&map=1&compare=2026) | Pan to a street corner and compare the two alignments. |

On a phone, drag with one finger to **Pan**. Switch to **Orbit** to turn and tilt with one finger. In either mode, pinch to zoom, twist to rotate or move two fingers together to orbit and tilt.

With a mouse, drag to pan, scroll to zoom, and Shift-drag to turn and tilt. **Y** opens dates, **T** opens stories, **C** compares and **H** hides the controls. Choose the left or right date before dragging the timeline. Use the link control to save a reproducible view.

## One contribution

[Choose a proposed assignment](https://github.com/ariel-nathan/atlas/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22help%20wanted%22) or suggest one. You can try the [standalone WebGPU preview](docs/landmark-preview.md) with `npm run preview:landmark`. It includes a fictional example, a grid in metres and a shareable camera pose. This lets contributors and reviewers inspect one model before the wider location is integrated.

Start with one visible change in a named place at a documented point in time. The complete Jerusalem timeline is a collection of submissions. An individual contribution can be much smaller. If you use an AI assistant, run it under your own account and keep credentials local.

1. **Agree on the scope.** Use the [issue template](.github/ISSUE_TEMPLATE/history.md). Identify a footprint, a historical window, an owner, a branch and an evidence question. Wait for the lead to confirm the assignment in the shared [claim ledger](docs/review/hosted-claims.md). Comments and independent local reservations do not prevent collisions.
2. **Research first.** Write the brief alongside the code. Give each important claim a source and a page, map sheet, figure or record identifier. Separate what is documented from what is inferred and what the model supplies for illustration. Record uncertainty, conflicting dates and reuse terms.
3. **Build and show the difference.** Use metre-scale geography and the existing mesh writer. Include a repeatable view, a comparison at a nearby date where available and a test for the change. Keep the scope on the physical place. This viewer excludes individual people, economic systems and population tracking.
4. **Open one pull request.** Include the [submission record](.github/pull_request_template.md), brief, implementation, tests, credits and issue link in the same revision. The lead checks the evidence and the rendered result at that commit. Revisions reopen review.

See [the author instructions](AGENTS.md), [historical dates](docs/review/periods.md), [modern districts](docs/review/jerusalem.md) and [lead review](docs/review/process.md). Follow a real example from [assignment](docs/issues/ATLAS-0016.json) to [brief](docs/research/jerusalem-wilson.md), [module](src/jerusalem/periods/wilson.ts), [tests](tests/jerusalem-period-wilson.test.mjs) and [PR notes](docs/review/ATLAS-0016.md). Use the example to see the evidence trail. The length and detail reflect that particular survey.

## What is supported

The globe provides modern geographic context. The historical layers cover Jerusalem and its surroundings. The camera works in metres, but evidence varies by period and location. Many plots, heights, slopes and finishes are estimates. Moving between dates can also reveal differences between surveys. See [the integration brief](docs/research/core-integration.md) and [local library](http://127.0.0.1:5175/survey/jerusalem/library/index.html).

The [renderer](src/jerusalem/renderer.ts) uses raw WebGPU and WGSL with TypeScript. [Rust and WebAssembly](docs/spatial.md) handle spatial placement. The project has no runtime rendering dependencies. [Amboise](AMBOISE.md) remains an isolated archive.

## Verify

```sh
npm test
npm run test:geometry
npm run build
npm run test:jerusalem:production
npm run test:launch
```

With the development server running, use `npm run test:jerusalem` for the same browser checks plus a motion test that tracks the enamel beneath the hands of the 1912 Jaffa Gate clock across 25 camera angles. The checks use Edge on Windows and Playwright Chromium elsewhere. Set `ATLAS_CHANNEL` to select an installed Chromium channel. Reports and screenshots go to `test-results/jerusalem/`. Serve the built `dist/` at the root of its origin.

The touch checks use a phone viewport and the host GPU. After building, run `npm run test:mobile` and `npm run test:mobile -- --desktop` to compare the same gestures. `npm run test:mobile:stress` visits all 24 dates, opens the historical surveys and checks browser suspend and restore. See [mobile testing and limits](docs/mobile.md) before interpreting timings or testing a phone.

## Publish a static build

Run `npm run build` and serve `dist/` at the root of an HTTPS origin. No server-side simulation or API keys are required. Launch checks use fresh browser contexts, transfer budgets of 12.5 MB on mobile and 15 MB on desktop, saved links, the flight, a compact viewport and the WebGPU fallback. Run both browser checks against a deployed copy by supplying its public URL. The first checks the initial transfer and tests playback and seeking in the fallback video. The second visits all 24 dates and exercises the historical maps and shared views.

```sh
npm run test:launch -- https://atlas.arielnathan.com/
npm run test:jerusalem:production -- https://atlas.arielnathan.com/
```

The build compresses the map and terrain and verifies lossless recovery. It preserves the original downloads. The viewer starts with smaller orbital and regional textures and requests detailed imagery on desktop when the camera settles at the corresponding scale. Use `npm run bake:previews` with FFmpeg after replacing the credited source rasters. Run `npm run share:card` after a build to refresh the social preview with local artwork.

### Production deployment

Every push to `main` in `ariel-nathan/atlas`, including a merged pull request, triggers Cloudflare Workers Builds. Cloudflare runs `npm run build` and publishes `dist/` to [atlas.arielnathan.com](https://atlas.arielnathan.com/) after the build succeeds. Other branches and open pull requests do not deploy.

Check the commit on GitHub or the **Builds** tab of the `atlas-jerusalem` Worker for the result. Cloudflare stores the Git connection and build commands. [cloudflare.config.ts](cloudflare.config.ts) sets the Worker name and hostname. Maintainers can still run `cf deploy ./dist` for a manual release after building locally.

Forks should change the Worker name, hostname and public metadata in `index.html` before deploying.

## License and credits

Original Atlas software is available under the [MIT license](LICENSE). The [source credits and reuse terms](THIRD_PARTY.md) cover third-party materials, including maps, imagery, survey data, fonts and components of the WebAssembly binary. See the [research briefs](docs/research/) for sources, dates and uncertainty.
