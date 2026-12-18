# Preview one landmark

Use this local WebGPU viewer to inspect an isolated mesh before its city has terrain or a timeline. From the repository root, install dependencies with `npm ci` and run the fictional garden pavilion example.

```sh
npm run preview:landmark
```

Open the loopback URL printed by Vite in a browser with WebGPU enabled. The default port is 5186. Stop the server with Ctrl+C. The preview is separate from the public viewer and loads no geographic datasets.

## Supply a model

After the lead confirms the [assignment](review/process.md) and you write the research brief, create `src/landmarks/<lowercase-slug>.ts` with the agreed slug. Here is a minimal fictional example for `src/landmarks/sample-plinth.ts`.

```ts
import type {MeshBuilder} from '../mesh.ts'

export default {
  name: 'Sample plinth',
  lon: 0, lat: 0, year: 1900,
  build(m: MeshBuilder) {
    m.box(0, .25, 0, 4, .5, 3, 0xd9c5a2)
  }
}
```

```sh
npm run preview:landmark -- src/landmarks/sample-plinth.ts
```

The default export supplies a name, WGS 84 longitude and latitude in degrees, a representative civil year (negative for BCE, no year zero) and a synchronous `build` function. Keep the exact interval in the issue definition. Local coordinates use metres east (+X), up (+Y) and south (+Z) from the anchor, with the ground at Y = 0. See the [mesh writer](../src/mesh.ts) and [example](../tools/landmark-preview/example.ts). Only run local source you trust. The selected module executes in the browser.

## Review a view

- Drag to orbit. Hold Shift or use the right mouse button while dragging to pan. Scroll to zoom. On touchscreens, use two fingers to pan or pinch.
- **Fit** frames the geometry. Dimensions are east–west, height and north–south extents in metres, including foundations. The grid marks 1 m and 5 m intervals. Hide it to inspect below ground.
- **Copy view** saves the camera URL. Include the launch command, exact commit, viewport size and copied URL in the pull request. Reviewers run that command at the same revision and append the `#view=…` fragment to their own loopback URL if the port differs.

The fragment records the focus XYZ and distance in metres, followed by camera azimuth from south toward east and elevation in degrees. It also records when the grid is hidden. The preview uses fixed lighting and flat colours. Confirm materials, terrain, chronology and geographic placement separately during integration.
